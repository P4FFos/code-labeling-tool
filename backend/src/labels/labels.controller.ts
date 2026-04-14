import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { LabelsService } from './labels.service';
import { CreateLabelDto } from './dto/labels-create.dto';
import { UpdateLabelDto } from './dto/labels-update.dto';

// labels controller /api/labels
@Controller('labels')
export class LabelsController {
  constructor(private readonly labelsService: LabelsService) { }

  //TODO: fix human-created labels' pathes to avoid route shadowing problem

  // POST api/labels/create endpoint to create a human label
  @Post('create')
  create(@Body() dto: CreateLabelDto) {
    return this.labelsService.create(dto);
  }

  // GET /api/labels/suggested endpoint to get all suggested labels from the LLM
  @Get('suggested')
  findAllSuggested() {
    return this.labelsService.findAllSuggested();
  }

  // GET /api/labels/suggested/:id endpoint to get a specific suggested label by id
  @Get('suggested/:id')
  findOneSuggested(@Param('id') id: string) {
    return this.labelsService.findOneSuggested(id);
  }

  // GET /api/labels/file/:fileId endpoint to get labels for a specific file
  @Get('file/:fileId')
  findByFile(@Param('fileId') fileId: string) {
    return this.labelsService.findByFile(fileId);
  }

  // GET /api/labels/:id endpoint to get a specific label by id
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.labelsService.findOne(id);
  }

  // PATCH api/labels/:id endpoint to update a specific label
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateLabelDto) {
    return this.labelsService.update(id, dto);
  }

  // PATCH /api/labels/suggested/:id endpoint to edit a suggested label
  @Patch('suggested/:id')
  updateSuggestedLabel(@Param('id') id: string, @Body() dto: UpdateLabelDto) {
    return this.labelsService.update(id, dto);
  }

  // PATCH api/labels/suggested/:id/accept endpoint to accept a suggested by LLM label by updating 'approved' attribute
  @Patch('suggested/:id/accept')
  acceptSuggestedLabel(@Param('id') id: string, @Body() dto: UpdateLabelDto) {
    return this.labelsService.update(id, { ...dto, approved: true });
  }

  // DELETE api/labels/suggested/:id/reject endpoint to reject a suggested by LLM label by deleting that label
  @Delete('suggested/:id/reject')
  rejectSuggestedLabel(@Param('id') id: string) {
    return this.labelsService.remove(id);
  }

  // DELETE api/labels/:id endpoint to delete a specific label
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.labelsService.remove(id);
  }
}
