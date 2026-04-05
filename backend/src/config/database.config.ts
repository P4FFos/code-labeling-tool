import { DataSource, type DataSourceOptions } from 'typeorm';
import { CodeSegment } from '../common/database/segment.entity.js';
import { RepositoryFile } from '../common/database/file.entity.js';
import { RepositoryEntity } from '../common/database/repository.entity.js';
import { StaticAnalysis } from '../common/database/static-analysis.entity.js';
import { User } from '../common/database/user.entity.js';
import { Label } from '../common/database/label.entity.js';

const entities = [
  RepositoryEntity,
  RepositoryFile,
  CodeSegment,
  StaticAnalysis,
  Label,
  User,
];

const env = process.env;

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

export const AppDataSource = new DataSource(databaseConfig);
