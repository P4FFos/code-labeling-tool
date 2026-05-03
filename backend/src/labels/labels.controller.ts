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

  // GET /api/labels/user-predefined/list/:userId endpoint to get all user-defined predefined labels
  @Get('user-predefined/list/:userId')
  findAllUserPredefinedLabels(@Param('userId', new ParseUUIDPipe()) userId: string) {
    return this.labelsService.findAllUserPredefinedLabels(userId);
  }

  // GET /api/labels/predefined/system endpoint to get all system predefined labels from the enum
  @Get('predefined/system')
  getSystemPredefinedLabels(): string[] {
    return this.labelsService.getSystemPredefinedLabels();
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

  // DELETE api/user-predefined/:userId/label/:id endpoint to delete a specific user-defined predefined label
  @Delete('user-predefined/:userId/label/:id')
  removeUserPredefinedLabel(
    @Param('userId', new ParseUUIDPipe()) userId: string,
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.labelsService.removeUserPredefinedLabel(id, userId);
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
