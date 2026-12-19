import { Controller, Post } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { signAnonymousToken } from './jwt-token.service';

@Controller('auth')
export class AuthController {
  @Post('anonymous')
  issueAnonymousSession() {
    const userId = randomUUID();
    const token = signAnonymousToken(userId);
    return { userId, token };
  }
}
