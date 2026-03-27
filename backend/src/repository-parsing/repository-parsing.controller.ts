import { Body, Controller, Post } from '@nestjs/common';
import { RepositoryParsingService } from './repository-parsing.service';
import { BadRequestException } from '@nestjs/common';
import { ParseRepositoryDto } from './dto/reporitory-parsing.dto';

// controller /api/repository-parsing
@Controller('repository-parsing')
export class RepositoryParsingController {
  constructor(
    private readonly repositoryParsingService: RepositoryParsingService,
  ) { }

  // POST /repository-parsing/parse endpoint to parse a repository with a URL
  @Post('parse')
  async parseRepository(@Body() body: ParseRepositoryDto) {
    const url = body.url.trim();

    if (!url) {
      throw new BadRequestException('URL is required');
    }

    // trigger parsing function in the service and return the result
    return this.repositoryParsingService.parseRepository(url);
  }
}
