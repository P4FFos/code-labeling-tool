import { Body, Controller, Post, Get, Delete, Param, ParseUUIDPipe } from '@nestjs/common';
import { RepositoryParsingService } from './repository-parsing.service';
import { BadRequestException } from '@nestjs/common';
import { ParseRepositoryDto } from './dto/repository-parsing.dto';

// controller /api/repository-parsing
@Controller('repository-parsing')
export class RepositoryParsingController {
  constructor(
    private readonly repositoryParsingService: RepositoryParsingService,
  ) { }

  // POST /repository-parsing/parse endpoint to parse a repository with a URL
  @Post('parse')
  async parseRepository(@Body() body: ParseRepositoryDto) {
    const { url, userId } = body;

    if (!url) {
      throw new BadRequestException('URL is required');
    }

    // trigger parsing function in the service and return the result
    return this.repositoryParsingService.parseRepository(url.trim(), userId);
  }

  // GET /repository-parsing/:repositoryId/files endpoint to get all files for a repository
  @Get(':repositoryId/files')
  async getRepositoryFiles(@Param('repositoryId', new ParseUUIDPipe()) repositoryId: string) {
    return this.repositoryParsingService.getRepositoryFiles(repositoryId);
  }

  // GET /repository-parsing/files/:fileId endpoint to get a specific file by ID
  @Get('files/:fileId')
  async getFileById(@Param('fileId', new ParseUUIDPipe()) fileId: string) {
    return this.repositoryParsingService.getFileById(fileId);
  }

  // DELETE /repository-parsing/files/:fileId endpoint to delete a file by ID
  @Delete('files/:fileId')
  async deleteFile(@Param('fileId', new ParseUUIDPipe()) fileId: string) {
    return this.repositoryParsingService.deleteFile(fileId);
  }

  // DELETE /repository-parsing/:repositoryId endpoint to delete a repository and all its files
  @Delete(':repositoryId')
  async deleteRepository(@Param('repositoryId', new ParseUUIDPipe()) repositoryId: string) {
    return this.repositoryParsingService.deleteRepository(repositoryId);
  }
}
