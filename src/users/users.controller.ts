import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AdminGuard } from '../auth/admin.guard';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RegisterDto } from '../auth/dto/register.dto';
import { UsersService } from './users.service';
import { opcionesImagen, subirImagen } from '../common/imagenes';

@Controller('users')
@UseGuards(JwtAuthGuard, AdminGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  listar(@Query('offset') offset?: string, @Query('limit') limit?: string) {
    return this.usersService.listar(Number(offset) || 0, Number(limit) || 10);
  }

  @Post()
  @UseInterceptors(FileInterceptor('imagen', opcionesImagen))
  async crear(
    @Body() dto: RegisterDto,
    @Body('perfil') perfil?: string,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const url = await subirImagen(file, 'perfiles');
    return this.usersService.crearDesdeAdmin(dto, perfil, url);
  }

  @Delete(':id')
  baja(@Param('id') id: string, @Req() req: any) {
    return this.usersService.cambiarEstado(id, false, req.user.sub);
  }

  @Post(':id/alta')
  alta(@Param('id') id: string, @Req() req: any) {
    return this.usersService.cambiarEstado(id, true, req.user.sub);
  }
}
