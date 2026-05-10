"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcrypt"));
const prisma = new client_1.PrismaClient();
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
            role: client_1.Role.ADMIN,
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
            role: client_1.Role.INSTRUCTOR,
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
            role: client_1.Role.STUDENT,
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
//# sourceMappingURL=seed.js.map