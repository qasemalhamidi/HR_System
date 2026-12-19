import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { EmployeeStatus } from '../common/enums';
import { User } from '../database/entities/user.entity';
import { AuthUser } from './auth.types';

@Injectable()
export class AuthService {
  constructor(@InjectRepository(User) private users: Repository<User>, private jwt: JwtService) {}

  async login(email: string, password: string) {
    const user = await this.users
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .leftJoinAndSelect('u.employee', 'e')
      .where('LOWER(u.email) = LOWER(:email)', { email })
      .getOne();

    // Same error for unknown email / wrong password / inactive account (no user enumeration)
    const ok = user && (await bcrypt.compare(password, user.passwordHash)) && user.employee.status === EmployeeStatus.Active;
    if (!ok) throw new UnauthorizedException('Invalid email or password');

    const accessToken = await this.jwt.signAsync({ sub: user.id, role: user.role, employeeId: user.employeeId });
    return { accessToken, user: this.toProfile(user) };
  }

  async me(auth: AuthUser) {
    const user = await this.users.findOne({ where: { id: auth.userId }, relations: { employee: true } });
    if (!user) throw new UnauthorizedException();
    return this.toProfile(user);
  }

  async changePassword(auth: AuthUser, currentPassword: string, newPassword: string) {
    const user = await this.users.createQueryBuilder('u').addSelect('u.passwordHash').where('u.id = :id', { id: auth.userId }).getOne();
    if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) throw new BadRequestException('Current password is incorrect');
    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await this.users.save(user);
    return { success: true };
  }

  private toProfile(u: User) {
    const e = u.employee;
    return {
      id: u.id, email: u.email, role: u.role, employeeId: u.employeeId,
      fNameAr: e.fNameAr, lNameAr: e.lNameAr, fNameEn: e.fNameEn, lNameEn: e.lNameEn,
    };
  }
}
