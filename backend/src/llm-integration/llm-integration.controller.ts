import { Controller, Post, Body } from '@nestjs/common';
import { BadRequestException } from '@nestjs/common';
import { LlmIntegrationService } from './llm-integration.service';
import { LlmAnalyzeDto } from './dto/llm-analyze.dto';

// llm-integration controller /api/llm/
@Controller('llm')
export class LllmIntegrationController {
  constructor(private readonly llmIntegrationService: LlmIntegrationService) { }

  // POST /api/llm/analyze endpoint to analyze file/segment with LLM
  @Post('analyze')
  postRequest(@Body() dto: LlmAnalyzeDto) {
    const allowedLabelTypes = ['llm-defined', 'llm-predefined', 'user-predefined'];
    
    if (!allowedLabelTypes.includes(dto.labelType)) {
      throw new BadRequestException('Invalid labelType');
    }

    if (dto.labelType === 'user-predefined' && !dto.userId) {
      throw new BadRequestException('UserId is required ');
    }

    return this.llmIntegrationService.analyze(dto);
  }
}
