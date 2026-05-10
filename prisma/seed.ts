import { PrismaClient,Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');


  const adminPassword = await bcrypt.hash('Admin@123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      password: adminPassword,
      firstName: 'System',
      lastName: 'Admin',
      role: Role.ADMIN,
    },
  });


  const instructorPassword = await bcrypt.hash('Instructor@123', 10);
  const instructor = await prisma.user.upsert({
    where: { email: 'instructor@example.com' },
    update: {},
    create: {
      email: 'instructor@example.com',
      password: instructorPassword,
      firstName: 'Jane',
      lastName: 'Smith',
      role: Role.INSTRUCTOR,
    },
  });

  const studentPassword = await bcrypt.hash('Student@123', 10);
  await prisma.user.upsert({
    where: { email: 'student@example.com' },
    update: {},
    create: {
      email: 'student@example.com',
      password: studentPassword,
      firstName: 'John',
      lastName: 'Doe',
      role: Role.STUDENT,
    },
  });


  const course = await prisma.course.create({
    data: {
      title: 'Introduction to NestJS',
      description: 'Learn NestJS from the ground up with TypeScript and PostgreSQL.',
      price: 49.99,
      status: 'PUBLISHED',
      instructorId: instructor.id,
    },
  });


  const module = await prisma.module.create({
    data: {
      title: 'Getting Started',
      description: 'Setup and first steps',
      order: 1,
      courseId: course.id,
    },
  });


  const lesson = await prisma.lesson.create({
    data: {
      title: 'Project Setup',
      content: 'In this lesson we will set up a new NestJS project.',
      order: 1,
      moduleId: module.id,
    },
  });


  await prisma.assignment.create({
    data: {
      title: 'Create your first NestJS module',
      description: 'Create a simple CRUD module following the patterns taught in this lesson.',
      maxScore: 100,
      lessonId: lesson.id,
    },
  });

  console.log(' Seeding complete!');
  console.log(`Admin: admin@example.com / Admin@123`);
  console.log(`Instructor: instructor@example.com / Instructor@123`);
  console.log(`Student: student@example.com / Student@123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
