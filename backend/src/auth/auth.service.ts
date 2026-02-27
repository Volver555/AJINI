import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { AdminService } from '../admin/admin.service';
import { MailService } from '../mail/mail.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto, ResetPasswordDto } from './dto/forgot-password.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PasswordReset } from '../entities/password-reset.entity';
import { User } from '../entities/user.entity';
import { Admin } from '../entities/admin.entity';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private adminService: AdminService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private mailService: MailService,
    @InjectRepository(PasswordReset)
    private passwordResetRepo: Repository<PasswordReset>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async register(registerDto: RegisterDto) {
    const { password, confirmPassword, ...userData } = registerDto;

    if (password !== confirmPassword) {
      throw new BadRequestException('Les mots de passe ne correspondent pas');
    }

    const email = registerDto.email.trim().toLowerCase();

    const userExists = await this.usersService.findByEmail(email);
    if (userExists) {
      throw new ConflictException('Cet email est déjà utilisé');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const userToCreate: any = {
      ...userData,
      email: email,
      password: hashedPassword,
    };
    if (userData.dateNaissance && typeof userData.dateNaissance === 'string') {
      userToCreate.dateNaissance = new Date(userData.dateNaissance);
    }
    
    const newUser = await this.usersService.create(userToCreate);

    const { password: _, ...result } = newUser;
    return result;
  }

  async login(loginDto: LoginDto) {
    const email = loginDto.email.trim().toLowerCase();
    
    let user = await this.usersService.findByEmail(email);
    let role = 'user';
    let userId: number;

    if (!user) {
      const admin = await this.adminService.findByEmail(email);
      if (!admin) {
        throw new UnauthorizedException('Email ou mot de passe incorrect');
      }

      const passwordMatch = await bcrypt.compare(loginDto.password, admin.password);
      if (!passwordMatch) {
        throw new UnauthorizedException('Email ou mot de passe incorrect');
      }

      userId = admin.id;
      role = 'admin';
    } else {
      if (!user.password) {
        throw new UnauthorizedException('Email ou mot de passe incorrect');
      }
      
      const passwordMatch = await bcrypt.compare(loginDto.password, user.password);
      if (!passwordMatch) {
        throw new UnauthorizedException('Email ou mot de passe incorrect');
      }
      userId = user.id;
    }

    const tokenPayload = { sub: userId, email: email, role };
    const token = this.jwtService.sign(tokenPayload);
    
    return {
      access_token: token,
      user: {
        id: userId,
        email: email,
        role: role,
      },
    };
  }

  async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
    const user = await this.usersService.findByEmail(forgotPasswordDto.email);
    if (!user) {
      // security: don't tell if email exists
      return { message: 'Si cet email existe, un lien de réinitialisation a été envoyé' };
    }

    const resetToken = crypto.randomBytes(32).toString('hex');

    await this.passwordResetRepo.save({
      email: forgotPasswordDto.email,
      token: resetToken,
      createdAt: new Date(),
    });

    const frontendUrl = this.configService.get('FRONTEND_URL') || 'http://localhost:4200';
    const resetLink = `${frontendUrl}/auth/reset-password?token=${resetToken}`;

    await this.mailService.sendPasswordResetEmail(forgotPasswordDto.email, resetLink);

    return { message: 'Si cet email existe, un lien de réinitialisation a été envoyé' };
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const resetRecord = await this.passwordResetRepo.findOne({
      where: { token: resetPasswordDto.token },
      order: { createdAt: 'DESC' },
    });

    if (!resetRecord) {
      throw new BadRequestException('Token invalide ou expiré');
    }

    const now = Date.now();
    const tokenTime = resetRecord.createdAt.getTime();
    const oneHourInMs = 60 * 60 * 1000;
    if (now - tokenTime > oneHourInMs) {
      throw new BadRequestException('Token expiré');
    }

    const user = await this.usersService.findByEmail(resetRecord.email);
    if (!user) {
      throw new BadRequestException('Utilisateur non trouvé');
    }

    const newPassword = await bcrypt.hash(resetPasswordDto.password, 10);
    await this.userRepo.update(user.id, { password: newPassword });

    await this.passwordResetRepo.delete({ email: resetRecord.email });

    return { message: 'Mot de passe réinitialisé avec succès' };
  }
}

