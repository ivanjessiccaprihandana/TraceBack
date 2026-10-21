import { Body, Controller, Get, Param, ParseFilePipeBuilder, Patch, Post, Query, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ReturnStatus, Role } from '@prisma/client';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthUser, CurrentUser } from '../common/current-user.decorator';
import { Roles } from '../common/roles.decorator';
import { RolesGuard } from '../common/roles.guard';
import { CreateReturnDto } from './dto/create-return.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { ReturnsService } from './returns.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('returns')
export class ReturnsController {
  constructor(private readonly returns: ReturnsService) {}

  @Get()
  findAll(@Query('search') search?: string, @Query('status') status?: ReturnStatus, @Query('page') page?: number, @Query('limit') limit?: number) {
    return this.returns.findAll({ search, status, page, limit });
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.returns.findOne(id, user);
  }

  @Roles(Role.CS, Role.ADMIN)
  @Post()
  create(@Body() dto: CreateReturnDto, @CurrentUser() user: AuthUser) {
    return this.returns.create(dto, user);
  }

  @Roles(Role.CS, Role.WAREHOUSE, Role.TECHNICIAN, Role.ADMIN)
  @Post(':id/photos')
  @UseInterceptors(FileInterceptor('photo', {
    storage: diskStorage({
      destination: './uploads',
      filename: (_req, file, callback) => callback(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${extname(file.originalname)}`),
    }),
  }))
  addPhoto(
    @Param('id') id: string,
    @UploadedFile(new ParseFilePipeBuilder().addFileTypeValidator({ fileType: /(jpg|jpeg|png|webp)$/ }).addMaxSizeValidator({ maxSize: 5_000_000 }).build()) file: Express.Multer.File,
    @CurrentUser() user: AuthUser,
  ) {
    return this.returns.addPhoto(id, file, user);
  }

  @Roles(Role.WAREHOUSE, Role.TECHNICIAN, Role.ADMIN)
  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto, @CurrentUser() user: AuthUser) {
    return this.returns.updateStatus(id, dto, user);
  }
}
