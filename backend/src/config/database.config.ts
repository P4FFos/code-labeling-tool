import { DataSource, type DataSourceOptions } from 'typeorm';
import { SegmentEntity } from '../database/segment.entity.js';
import { FileEntity } from '../database/file.entity.js';
import { RepositoryEntity } from '../database/repository.entity.js';
import { StaticAnalysisEntity } from '../database/static-analysis.entity.js';
import { UserEntity } from '../database/user.entity.js';
import { LabelEntity } from '../database/label.entity.js';

// database entities
const entities = [
  RepositoryEntity,
  FileEntity,
  SegmentEntity,
  StaticAnalysisEntity,
  LabelEntity,
  UserEntity,
];

const env = process.env;

// database config 
const databaseConfig: DataSourceOptions = {
  type: 'postgres',
  host: env.DB_HOST || '127.0.0.1',
  port: Number(env.DB_PORT || 5432),
  username: env.DB_USERNAME || 'postgres',
  password: env.DB_PASSWORD || 'postgres',
  database: env.DB_NAME || 'code_labeling_tool',
  synchronize: env.DB_SYNCHRONIZE === 'true',
  logging: env.DB_LOGGING === 'true',
  entities,
};

// create TypeORM instance
export const AppDataSource = new DataSource(databaseConfig);
