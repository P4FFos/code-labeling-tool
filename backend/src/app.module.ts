import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RepositoryEntity } from './database/repository.entity';
import { FileEntity } from './database/file.entity';
import { SegmentEntity } from './database/segment.entity';
import { StaticAnalysisEntity } from './database/static-analysis.entity';
import { UserEntity } from './database/user.entity';
import { RepositoryParsingModule } from './repository-parsing/repository-parsing.module';
import { StaticAnalysisModule } from './static-analysis/static-analysis.module';
import { LabelsModule } from './labels/labels.module';
import { SegmentationModule } from './segmentation/segmentation.module';
import { LlmIntegrationModule } from './llm-integration/llm-integration.module';
import { LabelEntity } from './database/label.entity.js';
import { UserPredefinedLabelEntity } from './database/user-predefined-label.entity';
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
        FileEntity,
        SegmentEntity,
        StaticAnalysisEntity,
        LabelEntity,
        UserPredefinedLabelEntity,
        UserEntity,
      ],
      ssl: process.env.DB_SSL ? { rejectUnauthorized: false } : false,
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
