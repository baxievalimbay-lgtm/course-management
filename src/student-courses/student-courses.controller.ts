import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';

import { StudentCoursesService } from './student-courses.service';
import { EnrollDto, UpdateProgressDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '@prisma/client';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('student-courses')
export class StudentCoursesController {
  constructor(private studentCoursesService: StudentCoursesService) {}

  @Roles(Role.STUDENT)
  @Post('enroll')
  @HttpCode(HttpStatus.CREATED)
  enroll(@Body() dto: EnrollDto, @CurrentUser('id') userId: string) {
    return this.studentCoursesService.enroll(dto, userId);
  }

  @Get('my-enrollments')
  findMyEnrollments(@CurrentUser('id') userId: string) {
    return this.studentCoursesService.findMyEnrollments(userId);
  }

  @Roles(Role.STUDENT)
  @Patch(':id/progress')
  updateProgress(
    @Param('id') id: string,
    @Body() dto: UpdateProgressDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.studentCoursesService.updateProgress(id, dto, userId);
  }

  @Roles(Role.STUDENT)
  @Patch(':id/drop')
  drop(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.studentCoursesService.drop(id, userId);
  }
}
