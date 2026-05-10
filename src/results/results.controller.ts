import {
  Controller, Get, Post, Patch, Param, Body, UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ResultsService } from './results.service';
import { SubmitResultDto, GradeResultDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import {Role}  from '@prisma/client';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('results')
export class ResultsController {
  constructor(private resultsService: ResultsService) {}

  @Roles(Role.STUDENT)
  @Post('submit')
  @HttpCode(HttpStatus.CREATED)
  submit(@Body() dto: SubmitResultDto, @CurrentUser('id') userId: string) {
    return this.resultsService.submit(dto, userId);
  }

  @Roles(Role.INSTRUCTOR, Role.ADMIN)
  @Patch(':id/grade')
  grade(@Param('id') id: string, @Body() dto: GradeResultDto) {
    return this.resultsService.grade(id, dto);
  }

  @Get('mine')
  findMyResults(@CurrentUser('id') userId: string) {
    return this.resultsService.findMyResults(userId);
  }

  @Roles(Role.INSTRUCTOR, Role.ADMIN)
  @Get('assignment/:assignmentId')
  findByAssignment(
    @Param('assignmentId') assignmentId: string,
    @CurrentUser('id') requesterId: string,
    @CurrentUser('role') role: string,
  ) {
    return this.resultsService.findByAssignment(assignmentId, requesterId, role);
  }
}