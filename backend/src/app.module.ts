import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RepositoryEntity } from './common/database/repository.entity';
import { RepositoryFile } from './common/database/file.entity';
import { CodeSegment } from './common/database/segment.entity';
import { StaticAnalysis } from './common/database/static-analysis.entity';
import { User } from './common/database/user.entity';
import { RepositoryParsingModule } from './repository-parsing/repository-parsing.module';
import { StaticAnalysisModule } from './static-analysis/static-analysis.module';
import { LabelsModule } from './labels/labels.module';
import { SegmentationModule } from './segmentation/segmentation.module';
import { LlmIntegrationModule } from './llm-integration/llm-integration.module';
import { Label } from './common/database/label.entity.js';
import { UsersModule } from './users/users.module';

// app module used to import all modules 
@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT ?? 5432),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      synchronize: true,
      logging: false,
      entities: [
        RepositoryEntity,
        RepositoryFile,
        CodeSegment,
        StaticAnalysis,
        Label,
        User,
      ],
    }),
    RepositoryParsingModule,
    StaticAnalysisModule,
    SegmentationModule,
    LabelsModule,
    LlmIntegrationModule,
    UsersModule
  ],
})

export class AppModule { }