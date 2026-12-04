import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

/**
 * Step 1: login, refresh, logout, logout-all, me.
 * Step 2 (next): forgot and reset password, accept invite, change password.
 */
@Module({ controllers: [AuthController], providers: [AuthService], exports: [AuthService] })
export class AuthModule {}
