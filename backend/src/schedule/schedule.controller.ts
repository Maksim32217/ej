import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { JwtAuthGuard } from '../auth/jwt.guard';

@Controller('schedule')
@UseGuards(JwtAuthGuard)
export class ScheduleController {
  constructor(private prisma: PrismaService) {}
  @Get()
  async get(@Req() req: any) {
    const user = await this.prisma.user.findUnique({ where: { id: req.user.userId }});
    if (!user) return [];
    if (user.role === 'TEACHER') {
      return this.prisma.lesson.findMany({
        where: { teacherId: user.id },
        include: { subject: true },
        orderBy: { date: 'asc' },
        take: 20
      });
    }
    // STUDENT
    const enrolls = await this.prisma.enrollment.findMany({ where: { userId: user.id }});
    const subjectIds = enrolls.map(e => e.subjectId);
    return this.prisma.lesson.findMany({
      where: { subjectId: { in: subjectIds } },
      include: { subject: true },
      orderBy: { date: 'asc' },
      take: 20
    });
  }
}
