import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLessonDto, UpdateLessonDto } from './dto';

@Injectable()
export class LessonsService {
  constructor(private prisma: PrismaService) {}

  async create(moduleId: string, dto: CreateLessonDto) {
    await this.verifyModuleExists(moduleId);
    return this.prisma.lesson.create({
      data: { ...dto, moduleId },
    });
  }

  async findByModule(moduleId: string) {
    await this.verifyModuleExists(moduleId);
    return this.prisma.lesson.findMany({
      where: { moduleId },
      orderBy: { order: 'asc' },
    });
  }

  async findOne(id: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id },
      include: { assignments: true },
    });
    if (!lesson) throw new NotFoundException(`Lesson ${id} not found`);
    return lesson;
  }

  async update(id: string, dto: UpdateLessonDto) {
    await this.findOne(id);
    return this.prisma.lesson.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.lesson.delete({ where: { id } });
    return { message: 'Lesson deleted successfully' };
  }

  private async verifyModuleExists(moduleId: string) {
    const mod = await this.prisma.module.findUnique({
      where: { id: moduleId },
    });

    if (!mod) {
      throw new NotFoundException(`Module ${moduleId} not found`);
    }
  }
}
