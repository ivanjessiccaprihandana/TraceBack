import { Module } from '@nestjs/common';
import { RolesGuard } from '../common/roles.guard';
import { ReturnsController } from './returns.controller';
import { ReturnsService } from './returns.service';

@Module({ controllers: [ReturnsController], providers: [ReturnsService, RolesGuard] })
export class ReturnsModule {}
