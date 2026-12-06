import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GuardadosService } from './guardados.service';

@Controller('publicaciones')
@UseGuards(JwtAuthGuard)
export class GuardadosController {
  constructor(private guardadosService: GuardadosService) {}

  @Get('guardadas')
  listarGuardadas(
    @Req() req: any,
    @Query('offset') offset?: string,
    @Query('limit') limit?: string,
  ) {
    return this.guardadosService.listarGuardadas(req.user.sub, Number(offset) || 0, Number(limit) || 10);
  }

  @Get('compartidas')
  listarCompartidas(
    @Req() req: any,
    @Query('offset') offset?: string,
    @Query('limit') limit?: string,
  ) {
    return this.guardadosService.listarCompartidas(req.user.sub, Number(offset) || 0, Number(limit) || 10);
  }

  @Post(':id/guardar')
  guardar(@Param('id') id: string, @Req() req: any) {
    return this.guardadosService.guardar(id, req.user.sub);
  }

  @Post(':id/quitar-guardado')
  quitarGuardado(@Param('id') id: string, @Req() req: any) {
    return this.guardadosService.quitarGuardado(id, req.user.sub);
  }

  @Post(':id/compartir')
  compartir(@Param('id') id: string, @Body('usuarioId') usuarioId: string, @Req() req: any) {
    return this.guardadosService.compartir(id, req.user.sub, usuarioId);
  }
}
