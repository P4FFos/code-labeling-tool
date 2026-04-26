import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe } from '@nestjs/common';
import { LabelsService } from './labels.service';
import { CreateLabelDto } from './dto/labels-create.dto';
import { UpdateLabelDto } from './dto/labels-update.dto';
import { CreateUserPredefinedLabelDto } from './dto/user-predefined-labels-create.dto';
import { Res } from '@nestjs/common';

// labels controller /api/labels
@Controller('labels')
export class LabelsController {
  constructor(private readonly labelsService: LabelsService) { }

  // POST api/labels/create endpoint to create a human label
  @Post('create')
  create(@Body() dto: CreateLabelDto) {
    return this.labelsService.create(dto);
  }

  // POST api/labels/user-predefined/create endpoint to create a user predefined label
  @Post('user-predefined/create')
  createUserPredefinedLabel(@Body() dto: CreateUserPredefinedLabelDto) {
    return this.labelsService.createUserPredefinedLabel(dto);
  }

  // GET /api/labels/suggested endpoint to get all suggested labels from the LLM
  @Get('suggested')
  findAllSuggested() {
    return this.labelsService.findAllSuggested();
  }

  // GET /api/labels/suggested/:id endpoint to get a specific suggested label by id
  @Get('suggested/:id')
  findOneSuggested(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.labelsService.findOneSuggested(id);
  }

  // GET /api/labels/llm-predefined/list endpoint to get all predefined labels
  @Get('llm-predefined/list')
  getSystemPredefinedLabels() {
    return this.labelsService.getSystemPredefinedLabels();
  }

  // GET /api/labels/llm-predefined/suggested endpoint to get all predefined label suggestions from LLM
  @Get('llm-predefined/suggested')
  findAllSystemPredefinedSuggested() {
    return this.labelsService.findAllSystemPredefinedSuggested();
  }

  // GET /api/labels/llm-predefined/suggested/:id endpoint to get a specific system predefined label suggestion from LLM
  @Get('llm-predefined/suggested/:id')
  findOneSystemPredefinedSuggested(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.labelsService.findOneSystemPredefinedSuggested(id);
  }

  // GET /api/labels/user-predefined/list endpoint to get all user-defined predefined labels
  @Get('user-predefined/list')
  findAllUserPredefinedLabels() {
    return this.labelsService.findAllUserPredefinedLabels();
  }

  // GET /api/labels/user-predefined/label/:id endpoint to get a specific user-defined predefined label
  @Get('user-predefined/label/:id')
  findOneUserPredefinedLabel(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.labelsService.findOneUserPredefinedLabel(id);
  }

  // GET /api/labels/user-predefined/suggested endpoint to get all user-defined predefined label suggestions from LLM
  @Get('user-predefined/suggested')
  findAllUserPredefinedSuggested() {
    return this.labelsService.findAllUserPredefinedSuggested();
  }

  // GET /api/labels/user-predefined/suggested/:id endpoint to get a specific user-defined predefined label suggestions from LLM
  @Get('user-predefined/suggested/:id')
  findOneUserPredefinedSuggested(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.labelsService.findOneUserPredefinedSuggested(id);
  }

  // GET /api/labels/file/:fileId endpoint to get labels for a specific file
  @Get('file/:fileId')
  findByFile(@Param('fileId', new ParseUUIDPipe()) fileId: string) {
    return this.labelsService.findByFile(fileId);
  }

  // GET /api/labels/:id endpoint to get a specific label by id
  @Get(':id')
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.labelsService.findOne(id);
  }

  // PATCH api/labels/:id endpoint to update a specific label
  @Patch(':id')
  update(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdateLabelDto) {
    return this.labelsService.update(id, dto);
  }

  // PATCH /api/labels/suggested/:id endpoint to edit a suggested label
  @Patch('suggested/:id')
  updateSuggestedLabel(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdateLabelDto) {
    return this.labelsService.update(id, dto);
  }

  // PATCH api/labels/suggested/:id/accept endpoint to accept a suggested by LLM label by updating 'approved' attribute
  @Patch('suggested/:id/accept')
  acceptSuggestedLabel(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdateLabelDto) {
    return this.labelsService.update(id, { ...dto, approved: true });
  }

  // DELETE api/labels/suggested/:id/reject endpoint to reject a suggested by LLM label by deleting that label
  @Delete('suggested/:id/reject')
  rejectSuggestedLabel(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.labelsService.remove(id);
  }

  // DELETE api/labels/:id endpoint to delete a specific label
  @Delete(':id')
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.labelsService.remove(id);
  }

  // DELETE api/labels/user-predefined/label/:id endpoint to delete a specific user-defined predefined label
  @Delete('user-predefined/label/:id')
  removeUserPredefinedLabel(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.labelsService.removeUserPredefinedLabel(id);
  }

  // GET api/file/:fileId/export endpoint to export labels as JSON
  @Get('file/:fileId/export')
  async export(
    @Param('fileId', new ParseUUIDPipe()) fileId: string,
    @Res({ passthrough: true }) res: any,
  ) {
    const result = await this.labelsService.export(fileId);
    // tell the client the response is a JSON file
    res.setHeader('Content-Type', 'application/json');
    // instruction to download the JSON using file name
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${result.file}-labels.json"`,
    );

    // return the aligned JSON 
    return JSON.stringify(result, null, 2);
  }
}
