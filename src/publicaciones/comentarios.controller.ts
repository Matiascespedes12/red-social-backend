import { Body, Controller, Get, Param, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ComentariosService } from './comentarios.service';

@Controller('publicaciones')
@UseGuards(JwtAuthGuard)
export class ComentariosController {
  constructor(private comentariosService: ComentariosService) {}

  @Get(':id/comentarios')
  listar(
    @Param('id') id: string,
    @Query('offset') offset?: string,
    @Query('limit') limit?: string,
  ) {
    return this.comentariosService.listar(id, Number(offset) || 0, Number(limit) || 5);
  }

  @Post(':id/comentarios')
  crear(@Param('id') id: string, @Req() req: any, @Body('mensaje') mensaje: string) {
    return this.comentariosService.crear(id, req.user.sub, mensaje);
  }

  @Put('comentarios/:comentarioId')
  modificar(
    @Param('comentarioId') comentarioId: string,
    @Req() req: any,
    @Body('mensaje') mensaje: string,
  ) {
    return this.comentariosService.modificar(comentarioId, req.user.sub, mensaje);
  }
}



