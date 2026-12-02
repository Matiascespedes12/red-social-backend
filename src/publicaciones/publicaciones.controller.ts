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
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PublicacionesService } from './publicaciones.service';
import { opcionesImagen, subirImagen } from '../common/imagenes';

@Controller('publicaciones')
@UseGuards(JwtAuthGuard)
export class PublicacionesController {
  constructor(private publicacionesService: PublicacionesService) {}

  @Post()
  @UseInterceptors(FileInterceptor('imagen', opcionesImagen))
  async crear(
    @Req() req: any,
    @Body('titulo') titulo: string,
    @Body('mensaje') mensaje: string,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const url = await subirImagen(file, 'publicaciones');
    return this.publicacionesService.crear(req.user.sub, titulo, mensaje, url);
  }

  @Get()
  listar(
    @Query('orden') orden?: string,
    @Query('usuario') usuario?: string,
    @Query('offset') offset?: string,
    @Query('limit') limit?: string,
  ) {
    return this.publicacionesService.listar(
      orden,
      usuario,
      Number(offset) || 0,
      Number(limit) || 10,
    );
  }

  @Get(':id')
  obtener(@Param('id') id: string) {
    return this.publicacionesService.obtener(id);
  }

  @Post(':id/me-gusta')
  darMeGusta(@Param('id') id: string, @Req() req: any) {
    return this.publicacionesService.darMeGusta(id, req.user.sub);
  }

  @Delete(':id/me-gusta')
  quitarMeGusta(@Param('id') id: string, @Req() req: any) {
    return this.publicacionesService.quitarMeGusta(id, req.user.sub);
  }

  @Delete(':id')
  eliminar(@Param('id') id: string, @Req() req: any) {
    return this.publicacionesService.eliminar(id, req.user);
  }
}
