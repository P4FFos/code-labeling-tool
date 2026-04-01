import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { LabelsService } from './labels.service';
import { CreateLabelDto } from './dto/labelsCreate.dto';
import { UpdateLabelDto } from './dto/labelsUpdate.dto';

@Controller('labels') // All these URLs start with /labels
export class LabelsController {
  constructor(private readonly labelsService: LabelsService) {}

  @Post() // Create a label
  create(@Body() dto: CreateLabelDto) {
    return this.labelsService.create(dto);
  }

  @Get() // List all labels
  findAll() {
    return this.labelsService.findAll();
  }

  @Get(':id') // Get one label by ID
  findOne(@Param('id') id: string) {
    return this.labelsService.findOne(id);
  }

  @Patch(':id') // Update a label
  update(@Param('id') id: string, @Body() dto: UpdateLabelDto) {
    return this.labelsService.update(id, dto);
  }

  @Delete(':id') // Delete a label
  remove(@Param('id') id: string) {
    return this.labelsService.remove(id);
  }
}