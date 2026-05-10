import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCourseDto, UpdateCourseDto } from './dto';

@Injectable()
export class CoursesService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateCourseDto, instructorId: string) {
    return this.prisma.course.create({
      data: { ...dto, instructorId },
      include: { instructor: { select: { id: true, firstName: true, lastName: true } } },
    });
  }

  async findAll(status?: string) {
    return this.prisma.course.findMany({
      where: status ? { status: status as any } : undefined,
      include: {
        instructor: { select: { id: true, firstName: true, lastName: true } },
        _count: { select: { modules: true, enrollments: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const course = await this.prisma.course.findUnique({
      where: { id },
      include: {
        instructor: true,
        modules: {
          orderBy: { order: 'asc' },
          include: { lessons: { orderBy: { order: 'asc' } } },
        },
      },
    });

    if (!course) throw new NotFoundException('Course not found');
    return course;
  }

  async update(id: string, dto: UpdateCourseDto, userId: string, role: string) {
    const course = await this.findOne(id);

    if (course.instructorId !== userId && role !== 'ADMIN') {
      throw new ForbiddenException('Not allowed');
    }

    return this.prisma.course.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string, userId: string, role: string) {
    const course = await this.findOne(id);

    if (course.instructorId !== userId && role !== 'ADMIN') {
      throw new ForbiddenException('Not allowed');
    }

    await this.prisma.course.delete({ where: { id } });

    return { message: 'Deleted' };
  }
}
