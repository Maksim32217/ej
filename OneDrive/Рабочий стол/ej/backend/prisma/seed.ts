import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
const prisma = new PrismaClient();

async function main() {
  await prisma.labSubmission.deleteMany();
  await prisma.labTeamMember.deleteMany();
  await prisma.labTeam.deleteMany();
  await prisma.lab.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.groupSubject.deleteMany();
  await prisma.subjectTeacher.deleteMany();
  await prisma.user.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.group.deleteMany();

  const pass = await bcrypt.hash('student123', 10);
  const tpass = await bcrypt.hash('teacher123', 10);

  const group = await prisma.group.create({ data: { name: 'ИС-41' }});
  const teacher = await prisma.user.create({ data: { email: 'teacher@ej.local', name: 'Иванов И.И.', role: 'TEACHER', password: tpass }});
  const s1 = await prisma.user.create({ data: { email: 'student@ej.local', name: 'Петров П.П.', role: 'STUDENT', password: pass, groupId: group.id, isNew: true }});
  const s2 = await prisma.user.create({ data: { email: 'ivanov@ej.local', name: 'Сидоров С.С.', role: 'STUDENT', password: pass, groupId: group.id }});

  const subj = await prisma.subject.create({ data: { name: 'Веб-программирование', code: 'WEB-101', description: 'Next.js / NestJS'}});
  await prisma.subjectTeacher.create({ data: { subjectId: subj.id, teacherId: teacher.id }});
  await prisma.groupSubject.create({ data: { groupId: group.id, subjectId: subj.id }});
  await prisma.enrollment.createMany({ data: [
    { userId: s1.id, subjectId: subj.id },
    { userId: s2.id, subjectId: subj.id }
  ]});

  const today = new Date();
  const lessons = [];
  for (let i = 0; i < 5; i++) {
    const d = new Date(today); d.setDate(d.getDate() - i*7);
    lessons.push(await prisma.lesson.create({ data: { subjectId: subj.id, date: d, topic: `Занятие ${i+1}`, startMin: 540, endMin: 630, teacherId: teacher.id, groupName: group.name }}));
  }

  await prisma.attendance.createMany({ data: [
    { lessonId: lessons[0].id, studentId: s1.id, grade: 9, status: 'PRESENT' },
    { lessonId: lessons[0].id, studentId: s2.id, grade: 8, status: 'LATE' },
  ]});

  await prisma.lab.createMany({ data: [
    { subjectId: subj.id, title: 'Лаб 1. REST API', description: 'Сделать CRUD', type: 'LAB', order: 1, deadline: new Date(Date.now()+7*86400000), teamWork: false, materials: 'https://nodejs.org' },
    { subjectId: subj.id, title: 'Лаб 2. Auth', description: 'JWT авторизация', type: 'LAB', order: 2, deadline: new Date(Date.now()+14*86400000), teamWork: true },
    { subjectId: subj.id, title: 'Контрольная 1', description: '', type: 'CONTROL', order: 3 }
  ]});

  console.log('Seed done. teacher@ej.local / teacher123 | student@ej.local / student123');
}
main();
