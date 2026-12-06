import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { EstadisticasService } from '../estadisticas/estadisticas.service';
import { opcionesImagen, subirImagen } from '../common/imagenes';
import { UsersService } from './users.service';

@Controller('perfil')
@UseGuards(JwtAuthGuard)
export class PerfilController {
  constructor(
    private usersService: UsersService,
    private estadisticas: EstadisticasService,
  ) {}

  @Get()
  listarParaCompartir(@Req() req: any, @Query('buscar') buscar?: string) {
    return this.usersService.listarParaCompartir(req.user.sub, buscar);
  }

  @Patch('me')
  @UseInterceptors(FileInterceptor('imagen', opcionesImagen))
  async editar(
    @Req() req: any,
    @Body() body: any,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const url = await subirImagen(file, 'perfiles');
    return this.usersService.actualizarPerfil(
      req.user.sub,
      {
        nombre: body.nombre,
        apellido: body.apellido,
        descripcion: body.descripcion,
        fechaNacimiento: body.fechaNacimiento,
      },
      url,
    );
  }

  @Get(':id')
  async ver(@Param('id') id: string, @Req() req: any) {
    const user = await this.usersService.perfilPublico(id);
    await this.estadisticas.registrarVisita(req.user.sub, id);
    return user;
  }
}
