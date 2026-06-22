import { Body, Controller, Get, Param, Post, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import * as fs from 'fs';

@Controller('labs')
@UseGuards(JwtAuthGuard)
export class LabsController {
  constructor(private prisma: PrismaService) {
    fs.mkdirSync(process.env.UPLOAD_DIR || './uploads', { recursive: true });
  }

  @Get(':id')
  async get(@Param('id') id: string, @Req() req:any) {
    const lab = await this.prisma.lab.findUnique({ where: { id }, include: { subject: true, teams: { include: { members: { include: { user: true }}}}}});
    const submissions = await this.prisma.labSubmission.findMany({ where: { labId: id, studentId: req.user.userId }, orderBy: { submittedAt: 'desc'}});
    return { ...lab, mySubmissions: submissions };
  }

  @Post(':id/submit')
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: process.env.UPLOAD_DIR || './uploads',
      filename: (_req, file, cb) => cb(null, Date.now() + '-' + Math.round(Math.random()*1e9) + extname(file.originalname))
    })
  }))
  async submit(@Param('id') id: string, @UploadedFile() file: Express.Multer.File, @Body() body: any, @Req() req:any) {
    return this.prisma.labSubmission.create({
      data: {
        labId: id,
        studentId: req.user.userId,
        fileUrl: file ? `/uploads/${file.filename}` : null,
        fileName: file?.originalname || null,
        comment: body.comment || null
      }
    });
  }

  // Teacher: list submissions
  @Get(':id/submissions')
  async submissions(@Param('id') id: string) {
    return this.prisma.labSubmission.findMany({ where: { labId: id }, include: { student: true }, orderBy: { submittedAt: 'desc'}});
  }

  @Post(':id/grade')
  async grade(@Param('id') _id: string, @Body() body: { submissionId: string, grade: number, teacherComment?: string }) {
    return this.prisma.labSubmission.update({
      where: { id: body.submissionId },
      data: { grade: body.grade, teacherComment: body.teacherComment || null }
    });
  }
}
