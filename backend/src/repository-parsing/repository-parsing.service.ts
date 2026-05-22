import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { promises as fs } from 'fs';
import { spawn } from 'child_process';
import * as os from 'os';
import * as path from 'path';
import { Repository } from 'typeorm';

import { FileEntity } from '../database/file.entity';
import { RepositoryEntity } from '../database/repository.entity';

// service for repository parsing
@Injectable()
export class RepositoryParsingService {
  constructor(
    @InjectRepository(FileEntity)
    private readonly fileRepository: Repository<FileEntity>,
    @InjectRepository(RepositoryEntity)
    private readonly repository: Repository<RepositoryEntity>,
  ) { }
  // function to parse repository with URL
  async parseRepository(url: string, userId: string) {
    // URL and Name variables
    const repositoryUrl = url;
    const repositoryName = this.getRepositoryName(repositoryUrl);
    const repositoryExists = await this.repository.findOne({ where: { userId, url: repositoryUrl } });

    if (repositoryExists) {
      throw new BadRequestException('You already parsed this repository');
    }
    
    // create a repo entity and save it to the DB
    let repo = this.repository.create({
      name: repositoryName,
      url: repositoryUrl,
      userId: userId,
      status: 'parsing', // starting status while parsing
    });

    // save the repo
    repo = await this.repository.save(repo);

    // create temp folder for cloning
    const tempFolder = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-parse-'));
    const cloneFolder = await path.join(tempFolder, repositoryName);

    try {
      // clone the repo to the temp folder
      await this.cloneRepository(repositoryUrl, cloneFolder);

      // get all files from the repo
      const files = await this.getAllFiles(cloneFolder);

      // save each file in the DB
      await Promise.all(
        files.map(async (file) => {
          const content = await fs.readFile(file.fullPath, 'utf-8');

          const fileEntity = this.fileRepository.create({
            repositoryId: repo.id,
            path: file.relativePath,
            filename: file.filename,
            content: content,
          });

          return this.fileRepository.save(fileEntity);
        }),
      );

      // update status
      repo.status = 'parsed';
      await this.repository.save(repo);

      // return the result
      return {
        repositoryId: repo.id,
        name: repo.name,
        status: repo.status,
        importedFiles: files.length,
      };
    } catch (error) {
      // delete repository on fail
      await this.repository.delete(repo.id)

      throw new InternalServerErrorException('Failed to parse repository');
    } finally {
      await fs.rm(tempFolder, { recursive: true, force: true });
    }
  }

  // get the name of the repo from the URL by splitting it and taking the last part
  private getRepositoryName(url: string): string {
    const parts = url.split('/');
    const repositoryName = parts[parts.length - 1].replace('.git', '');
    return repositoryName;
  }

  // clone the git repo
  private async cloneRepository(url: string, folder: string): Promise<void> {
    return new Promise((resolve, reject) => {
      // spawn git clone process
      const process = spawn('git', ['clone', url, folder]);

      // if process is close code is 0 try to resolve, otherwise throw an error
      process.on('close', (code) => {
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`Clone failed with code ${code}`));
        }
      });
    });
  }

  // read all files and return the full path of them
  private async getAllFiles(folder: string): Promise<{ fullPath: string; relativePath: string; filename: string }[]> {
    const files: { fullPath: string; relativePath: string; filename: string }[] = [];
    await this.readFolder(folder, folder, files);
    return files;
  }

  // read all files and store full path of them in the array
  private async readFolder(
    root: string,
    current: string,
    result: { fullPath: string; relativePath: string, filename: string }[],
  ) {
    const files = await fs.readdir(current, { withFileTypes: true });

    // check each file in the folder
    for (const file of files) {
      const fullPath = path.join(current, file.name);

      if (file.isDirectory()) {
        if (file.name === '.git') {
          continue;
        }
        await this.readFolder(root, fullPath, result);
        continue;
      }

      if (!file.isFile()) {
        continue;
      }

      const pyFile = file.name.endsWith('.py'); // add .py files support
      const mdFile = file.name.endsWith('.md'); // add .md files support

      if (!pyFile && !mdFile) {
        continue;
      }

      // push the file to the results array
      result.push({
        fullPath,
        relativePath: path.relative(root, fullPath),
        filename: file.name,
      });
    }
  }

  // get all files for a repository
  async getRepositoryFiles(repositoryId: string) {
    // find file in the repository
    const files = await this.fileRepository.find({
      where: { repositoryId },
      select: ['id', 'path', 'filename'],
      order: { path: 'ASC' },
    });

    // check if file exists
    if (!files || files.length === 0) {
      throw new NotFoundException('No files found for this repository');
    }

    // return the file
    return files;
  }

  // get a specific file by ID with content
  async getFileById(fileId: string) {
    // get the file by id
    const file = await this.fileRepository.findOne({
      where: { id: fileId },
    });

    // check if file is found
    if (!file) {
      throw new NotFoundException('File not found');
    }

    // return the file
    return file;
  }

  // delete a repository and all its associated files by repository ID
  async deleteRepository(repositoryId: string) {
    // find the repository by id
    const repo = await this.repository.findOne({
      where: { id: repositoryId },
    });

    // check if repository is found
    if (!repo) {
      throw new NotFoundException('Repository not found');
    }
    
    // delete the repository
    await this.repository.delete(repositoryId);

    return { message: 'Repository deleted successfully', repositoryId };
  }
}
