import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { JwtAuthGuard } from '../auth/jwt.guard';

@Controller()
@UseGuards(JwtAuthGuard)
export class JournalController {
  constructor(private prisma: PrismaService) {}

  // Teacher & Student journal grid
  @Get('journal/:subjectId')
  async journal(@Param('subjectId') subjectId: string) {
    const subject = await this.prisma.subject.findUnique({ where: { id: subjectId }});
    const lessons = await this.prisma.lesson.findMany({ where: { subjectId }, orderBy: { date: 'asc'}});
    const enrollments = await this.prisma.enrollment.findMany({ where: { subjectId }, include: { user: true }});
    const students = enrollments.map(e => e.user).filter(u => u.role === 'STUDENT');
    const attendance = await this.prisma.attendance.findMany({ where: { lessonId: { in: lessons.map(l=>l.id)}}});
    const map = new Map(attendance.map(a => [`${a.lessonId}:${a.studentId}`, a]));
    const marks = students.map(s => lessons.map(l => map.get(`${l.id}:${s.id}`) || null));
    return { subject, students: students.map(({password, ...u})=>u), lessons, marks };
  }

  // Add lesson day
  @Post('journal/:subjectId/lesson')
  async addLesson(@Param('subjectId') subjectId: string, @Body() body: { date: string, topic?: string, startMin?: number, endMin?: number, groupName?: string }, @Req() req:any) {
    return this.prisma.lesson.create({ data: {
      subjectId,
      date: new Date(body.date),
      topic: body.topic || '',
      startMin: body.startMin ?? 540,
      endMin: body.endMin ?? 630,
      teacherId: req.user.userId,
      groupName: body.groupName
    }});
  }

  // Set grade / attendance
  @Patch('attendance')
  async setMark(@Body() body: { lessonId: string, studentId: string, grade?: number | null, status?: 'PRESENT'|'LATE'|'ABSENT' }) {
    return this.prisma.attendance.upsert({
      where: { lessonId_studentId: { lessonId: body.lessonId, studentId: body.studentId }},
      update: { grade: body.grade ?? undefined, status: body.status ?? undefined },
      create: { lessonId: body.lessonId, studentId: body.studentId, grade: body.grade ?? null, status: body.status || 'PRESENT' }
    });
  }

  // Student personal journal
  @Get('my/journal')
  async myJournal(@Req() req:any) {
    const enrolls = await this.prisma.enrollment.findMany({ where: { userId: req.user.userId }, include: { subject: true }});
    const out = [];
    for (const e of enrolls) {
      const lessons = await this.prisma.lesson.findMany({ where: { subjectId: e.subjectId }, orderBy: {date:'asc'}});
      const att = await this.prisma.attendance.findMany({ where: { studentId: req.user.userId, lessonId: { in: lessons.map(l=>l.id)}}});
      out.push({ subject: e.subject, lessons, attendance: att });
    }
    return out;
  }
}
