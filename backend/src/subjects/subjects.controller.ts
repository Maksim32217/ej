import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { JwtAuthGuard } from '../auth/jwt.guard';

@Controller('subjects')
@UseGuards(JwtAuthGuard)
export class SubjectsController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async list() { return this.prisma.subject.findMany(); }

  @Get(':id')
  async get(@Param('id') id: string) {
    return this.prisma.subject.findUnique({ where: { id }, include: { labs: { orderBy: { order: 'asc'}} }});
  }

  // Program / labs list
  @Get(':id/program')
  async program(@Param('id') id: string) {
    return this.prisma.lab.findMany({ where: { subjectId: id }, orderBy: { order: 'asc'}});
  }

  @Post(':id/labs')
  async addLab(@Param('id') id: string, @Body() body:any) {
    return this.prisma.lab.create({ data: {
      subjectId: id,
      title: body.title,
      description: body.description || '',
      type: body.type || 'LAB',
      order: body.order ?? 0,
      deadline: body.deadline ? new Date(body.deadline) : null,
      materials: body.materials || null,
      teamWork: !!body.teamWork
    }});
  }

  @Patch('labs/:labId')
  async updateLab(@Param('labId') labId: string, @Body() body:any) {
    return this.prisma.lab.update({ where: { id: labId }, data: {
      title: body.title,
      description: body.description,
      deadline: body.deadline ? new Date(body.deadline) : undefined,
      materials: body.materials,
      teamWork: body.teamWork,
      type: body.type,
      order: body.order
    }});
  }
}
