import { Controller, Post, Get, Body } from '@nestjs/common';
import { LlmIntegrationService } from './llm-integration.service';
import { LlmRequestDto } from './dto/llm-request.dto';
import { LlmResponseDto } from './dto/llm-response.dto';

@Controller('llm')
export class LllmIntegrationController {
  constructor(private readonly llmIntegrationService: LlmIntegrationService) { }

  @Post('request')
  postRequest(@Body() dto: LlmRequestDto) {
    return this.llmIntegrationService.request(dto);
  }

  @Get('response')
  getResponse(@Body() dto: LlmResponseDto) {
    return this.llmIntegrationService.response(dto);
  }
}