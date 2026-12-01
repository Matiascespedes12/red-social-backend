import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { AdminGuard } from '../auth/admin.guard';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RegisterDto } from '../auth/dto/register.dto';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(JwtAuthGuard, AdminGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  listar(@Query('offset') offset?: string, @Query('limit') limit?: string) {
    return this.usersService.listar(Number(offset) || 0, Number(limit) || 10);
  }

  @Post()
  @UseInterceptors(
    FileInterceptor('imagen', {
      storage: diskStorage({
        destination: './uploads/perfiles',
        filename: (_req, file, cb) =>
          cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${extname(file.originalname)}`),
      }),
    }),
  )
  crear(
    @Body() dto: RegisterDto,
    @Body('perfil') perfil?: string,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const url = file ? `/uploads/perfiles/${file.filename}` : undefined;
    return this.usersService.crearDesdeAdmin(dto, perfil, url);
  }

  @Patch(':id/baja')
  baja(@Param('id') id: string, @Req() req: any) {
    return this.usersService.cambiarEstado(id, false, req.user.sub);
  }

  @Patch(':id/alta')
  alta(@Param('id') id: string, @Req() req: any) {
    return this.usersService.cambiarEstado(id, true, req.user.sub);
  }
}
