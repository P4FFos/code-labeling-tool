import { DataSource, type DataSourceOptions } from 'typeorm';
import { CodeSegment } from '../database/segment.entity.js';
import { RepositoryFile } from '../database/file.entity.js';
import { RepositoryEntity } from '../database/repository.entity.js';
import { StaticAnalysis } from '../database/static-analysis.entity.js';
import { User } from '../database/user.entity.js';
import { Label } from '../database/label.entity.js';

// database entities
const entities = [
  RepositoryEntity,
  RepositoryFile,
  CodeSegment,
  StaticAnalysis,
  Label,
  User,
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
