import { Injectable } from '@nestjs/common';
import { LlmRequestDto } from './dto/llm-request.dto';
import { LlmResponseDto } from './dto/llm-response.dto';

@Injectable()
export class LlmIntegrationService {
  constructor() {}

  async request(dto: LlmRequestDto) {
    // todo: 
    return null;
  }

  async response(dto: LlmResponseDto) {
    // todo: 
    return null;
  }
}