import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateModuleDto, UpdateModuleDto } from './dto';

@Injectable()
export class ModulesService {
  constructor(private prisma: PrismaService) {}

  async create(courseId: string, dto: CreateModuleDto) {
    await this.verifyCourseExists(courseId);

    return this.prisma.module.create({
      data: { ...dto, courseId },
      include: { lessons: true },
    });
  }

  async findByCourse(courseId: string) {
    await this.verifyCourseExists(courseId);

    return this.prisma.module.findMany({
      where: { courseId },
      orderBy: { order: 'asc' },
      include: { lessons: { orderBy: { order: 'asc' } } },
    });
  }

  async findOne(id: string) {
    const mod = await this.prisma.module.findUnique({
      where: { id },
      include: { lessons: { orderBy: { order: 'asc' } } },
    });

    if (!mod) throw new NotFoundException(`Module ${id} not found`);
    return mod;
  }

  async update(id: string, dto: UpdateModuleDto) {
    await this.findOne(id);

    return this.prisma.module.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    await this.prisma.module.delete({ where: { id } });
    return { message: 'Module deleted successfully' };
  }

  private async verifyCourseExists(courseId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException(`Course ${courseId} not found`);
    }
  }
}
