import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EnrollDto, UpdateProgressDto } from './dto';

@Injectable()
export class StudentCoursesService {
  constructor(private prisma: PrismaService) {}

  async enroll(dto: EnrollDto, userId: string) {
    const course = await this.prisma.course.findUnique({ where: { id: dto.courseId } });
    if (!course) throw new NotFoundException('Course not found');
    if (course.status !== 'PUBLISHED') throw new ForbiddenException('Course is not available');

    const existing = await this.prisma.studentCourse.findUnique({
      where: { userId_courseId: { userId, courseId: dto.courseId } },
    });
    if (existing) throw new ConflictException('Already enrolled in this course');

    return this.prisma.studentCourse.create({
      data: { userId, courseId: dto.courseId },
      include: { course: { select: { id: true, title: true } } },
    });
  }

  async findMyEnrollments(userId: string) {
    return this.prisma.studentCourse.findMany({
      where: { userId },
      include: {
        course: {
          select: {
            id: true, title: true, thumbnail: true,
            instructor: { select: { firstName: true, lastName: true } },
          },
        },
      },
      orderBy: { enrolledAt: 'desc' },
    });
  }

  async updateProgress(enrollmentId: string, dto: UpdateProgressDto, userId: string) {
    const enrollment = await this.prisma.studentCourse.findUnique({
      where: { id: enrollmentId },
    });
    if (!enrollment) throw new NotFoundException('Enrollment not found');
    if (enrollment.userId !== userId) throw new ForbiddenException('Not your enrollment');

    const status = dto.progress === 100 ? 'COMPLETED' : 'ACTIVE';
    return this.prisma.studentCourse.update({
      where: { id: enrollmentId },
      data: { progress: dto.progress, status: status as any },
    });
  }

  async drop(enrollmentId: string, userId: string) {
    const enrollment = await this.prisma.studentCourse.findUnique({
      where: { id: enrollmentId },
    });
    if (!enrollment) throw new NotFoundException('Enrollment not found');
    if (enrollment.userId !== userId) throw new ForbiddenException('Not your enrollment');

    return this.prisma.studentCourse.update({
      where: { id: enrollmentId },
      data: { status: 'DROPPED' },
    });
  }
}
