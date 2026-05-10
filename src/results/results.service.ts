import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubmitResultDto, GradeResultDto } from './dto';

@Injectable()
export class ResultsService {
  constructor(private prisma: PrismaService) {}

  async submit(dto: SubmitResultDto, userId: string) {
    const assignment = await this.prisma.assignment.findUnique({
      where: { id: dto.assignmentId },
    });
    if (!assignment) throw new NotFoundException('Assignment not found');

    const existing = await this.prisma.result.findUnique({
      where: { userId_assignmentId: { userId, assignmentId: dto.assignmentId } },
    });
    if (existing && existing.status !== 'PENDING') {
      throw new ConflictException('Assignment already submitted');
    }

    return this.prisma.result.upsert({
      where: { userId_assignmentId: { userId, assignmentId: dto.assignmentId } },
      update: { status: 'SUBMITTED', submittedAt: new Date() },
      create: {
        userId,
        assignmentId: dto.assignmentId,
        status: 'SUBMITTED',
        submittedAt: new Date(),
      },
    });
  }

  async grade(resultId: string, dto: GradeResultDto) {
    const result = await this.prisma.result.findUnique({ where: { id: resultId } });
    if (!result) throw new NotFoundException('Result not found');

    return this.prisma.result.update({
      where: { id: resultId },
      data: {
        score: dto.score,
        feedback: dto.feedback,
        status: 'GRADED',
        gradedAt: new Date(),
      },
    });
  }

  async findMyResults(userId: string) {
    return this.prisma.result.findMany({
      where: { userId },
      include: {
        assignment: {
          select: { id: true, title: true, maxScore: true, lessonId: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByAssignment(assignmentId: string, requesterId: string, role: string) {
    const assignment = await this.prisma.assignment.findUnique({
      where: { id: assignmentId },
      include: {
        lesson: {
          include: {
            module: { include: { course: { select: { instructorId: true } } } },
          },
        },
      },
    });
    if (!assignment) throw new NotFoundException('Assignment not found');

    const instructorId = assignment.lesson.module.course.instructorId;
    if (role !== 'ADMIN' && instructorId !== requesterId) {
      throw new ForbiddenException('Only the course instructor or admin can view all results');
    }

    return this.prisma.result.findMany({
      where: { assignmentId },
      include: { user: { select: { id: true, firstName: true, lastName: true, email: true } } },
    });
  }
}