import { Injectable } from "@nestjs/common";
import { MARKERS } from './constants/markers.constants';
import { Marker } from './interface/markers.interface';
import { InjectRepository } from "@nestjs/typeorm";
import { StaticAnalysis } from "../common/database/static-analysis.entity";
import { Repository } from "typeorm";
import { RepositoryFile } from "../common/database/file.entity";

// service for static analysis
@Injectable()
export class StaticAnalysisService {
  constructor(
    @InjectRepository(StaticAnalysis)
    private readonly staticAnalysisRepository: Repository<StaticAnalysis>,
    @InjectRepository(RepositoryFile)
    private readonly repositoryFile: Repository<RepositoryFile>,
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

  // analyze file funcion which builds the context and saves it in the DB
  async analyzeFile(fileId: string): Promise<string[]> {
    const file = await this.repositoryFile.findOne({ where: { id: fileId } });
    if (!file) { throw new Error('File not found'); }
    const context = this.buildContext(file.content);
    let analysis = await this.staticAnalysisRepository.findOneBy({ fileId });

    if (!analysis) {
      analysis = this.staticAnalysisRepository.create({ fileId: file.id, context });
    } else {
      analysis.context = context;
    }

    // save context in the DB
    this.staticAnalysisRepository.save(analysis);

    return context;
  }
}
