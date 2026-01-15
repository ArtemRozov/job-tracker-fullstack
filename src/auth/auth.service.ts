import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { sign } from 'jsonwebtoken';
import { AuthResponseDto } from './auth.dto';

const JWT_SECRET = process.env.JWT_SECRET ?? 'changeme';

interface JwtPayload {
  userId: string;
}

interface AuthReturn {
  user: {
    id: string;
    email: string;
    name?: string | null;
  };
  token: string;
}

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async register(
    email: string,
    password: string,
    name?: string,
  ): Promise<AuthResponseDto> {
    try {
      const hashedPassword: string = await bcrypt.hash(password, 10);

      const user = await this.prisma.user.create({
        data: {
          email,
          passwordHash: hashedPassword,
          name,
        },
        select: {
          id: true,
          email: true,
          name: true,
        },
      });

      const payload: JwtPayload = { userId: user.id };
      const token: string = sign(payload, JWT_SECRET, { expiresIn: '1h' });

      return {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
        token,
      };
    } catch (err: unknown) {
      if (err instanceof Error) {
        throw new BadRequestException(err.message);
      }
      throw new BadRequestException(
        'Unknown error occurred during registration',
      );
    }
  }

  async login(email: string, password: string): Promise<AuthResponseDto> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email },
        select: {
          id: true,
          email: true,
          name: true,
          passwordHash: true,
        },
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      const valid: boolean = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        throw new UnauthorizedException('Invalid password');
      }

      const payload: JwtPayload = { userId: user.id };
      const token: string = sign(payload, JWT_SECRET, { expiresIn: '1h' });

      return {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
        token,
      };
    } catch (err: unknown) {
      if (err instanceof Error) {
        throw new BadRequestException(err.message);
      }
      throw new BadRequestException('Unknown error occurred during login');
    }
  }
}
