import { Module } from '@nestjs/common';
import { RepositoryParsingController } from './repository-parsing.controller';
import { RepositoryParsingService } from './repository-parsing.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RepositoryEntity } from '../database/repository.entity';
import { RepositoryFile } from '../database/file.entity';

// repo parsing module
@Module({
  imports: [
    TypeOrmModule.forFeature([RepositoryEntity, RepositoryFile])
  ],
  controllers: [RepositoryParsingController],
  providers: [RepositoryParsingService],
})

export class RepositoryParsingModule { }