import { Injectable, NotFoundException } from "@nestjs/common";
import { MARKERS } from './constants/markers.constants';
import { Marker } from './interface/markers.interface';
import { InjectRepository } from "@nestjs/typeorm";
import { StaticAnalysisEntity } from "../database/static-analysis.entity";
import { Repository } from "typeorm";
import { FileEntity } from "../database/file.entity";

// service for static analysis
@Injectable()
export class StaticAnalysisService {
  constructor(
    @InjectRepository(StaticAnalysisEntity)
    private readonly staticAnalysisRepository: Repository<StaticAnalysisEntity>,
    @InjectRepository(FileEntity)
    private readonly fileRepository: Repository<FileEntity>,
  ) { }

  // function to detect markers from the fileContent
  detectMarkers(fileContent: string): Marker[] {
    return MARKERS.filter((marker) => fileContent.includes(marker.marker));
  }

  // build context array based on markers identified
  buildContext(fileContent: string): string[] {
    const markers = this.detectMarkers(fileContent);
    const context = markers.map((marker) => marker.context);
    return [...new Set(context)];
  }

  // analyze file function which builds the context and saves it in the DB
  async analyzeFile(fileId: string): Promise<string[]> {
    // find the file by id
    const file = await this.fileRepository.findOne({ where: { id: fileId } });
    // check if it was found
    if (!file) { throw new NotFoundException('File not found'); }
    // build the context array
    const context = this.buildContext(file.content);
    let analysis = await this.staticAnalysisRepository.findOneBy({ fileId });

    if (!analysis) {
      analysis = await this.staticAnalysisRepository.create({ fileId: file.id, context });
    } else {
      analysis.context = context;
    }

    // save context in the DB
    await this.staticAnalysisRepository.save(analysis);

    // return the context array
    return context;
  }
}
