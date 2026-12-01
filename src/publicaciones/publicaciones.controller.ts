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
import { diskStorage } from 'multer';
import { extname } from 'path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PublicacionesService } from './publicaciones.service';

@Controller('publicaciones')
@UseGuards(JwtAuthGuard)
export class PublicacionesController {
  constructor(private publicacionesService: PublicacionesService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('imagen', {
      storage: diskStorage({
        destination: './uploads/publicaciones',
        filename: (_req, file, cb) =>
          cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${extname(file.originalname)}`),
      }),
    }),
  )
  crear(
    @Req() req: any,
    @Body('titulo') titulo: string,
    @Body('mensaje') mensaje: string,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const url = file ? `/uploads/publicaciones/${file.filename}` : undefined;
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





