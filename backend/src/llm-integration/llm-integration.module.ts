import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LlmIntegrationService } from './llm-integration.service';
import { LllmIntegrationController } from './llm-integration.controller';

@Module({
  providers: [LlmIntegrationService],
  controllers: [LllmIntegrationController],
})
export class LlmIntegrationModule {}