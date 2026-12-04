import { Module } from '@nestjs/common';
import { UsersService } from './users.service';

// TODO (step 2): UsersController for invites, team list, permissions, and disabling members.
@Module({ providers: [UsersService], exports: [UsersService] })
export class UsersModule {}
