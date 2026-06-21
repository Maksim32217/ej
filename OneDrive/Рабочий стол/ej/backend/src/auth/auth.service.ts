import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}
  async validate(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email }});
    if (!user) throw new UnauthorizedException();
    if (!await bcrypt.compare(password, user.password)) throw new UnauthorizedException();
    return user;
  }
  async login(email: string, password: string) {
    const user = await this.validate(email, password);
    const token = await this.jwt.signAsync({ sub: user.id, role: user.role });
    return { token, user: { id: user.id, email: user.email, name: user.name, role: user.role } };
  }
  async register(dto: { email:string, password:string, name:string, role:'STUDENT'|'TEACHER'}) {
    const hash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({ data: { email: dto.email, name: dto.name, role: dto.role as any, password: hash }});
    return this.login(dto.email, dto.password);
  }
}
