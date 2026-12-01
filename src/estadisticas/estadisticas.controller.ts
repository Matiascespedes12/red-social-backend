import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { EstadisticasService } from './estadisticas.service';

@Controller('estadisticas')
@UseGuards(JwtAuthGuard, AdminGuard)
export class EstadisticasController {
  constructor(private estadisticas: EstadisticasService) {}

  @Get('publicaciones-por-usuario')
  publicacionesPorUsuario(@Query('desde') desde?: string, @Query('hasta') hasta?: string) {
    return this.estadisticas.publicacionesPorUsuario(desde, hasta);
  }

  @Get('comentarios-por-dia')
  comentariosPorDia(@Query('desde') desde?: string, @Query('hasta') hasta?: string) {
    return this.estadisticas.comentariosPorDia(desde, hasta);
  }

  @Get('comentarios-por-publicacion')
  comentariosPorPublicacion(@Query('desde') desde?: string, @Query('hasta') hasta?: string) {
    return this.estadisticas.comentariosPorPublicacion(desde, hasta);
  }

  @Get('ingresos-por-usuario')
  ingresosPorUsuario(@Query('desde') desde?: string, @Query('hasta') hasta?: string) {
    return this.estadisticas.ingresosPorUsuario(desde, hasta);
  }

  @Get('visitas-a-mi-perfil')
  visitasAMiPerfil(
    @Req() req: any,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
  ) {
    return this.estadisticas.visitasAMiPerfil(req.user.sub, desde, hasta);
  }

  @Get('me-gusta-por-dia')
  meGustaPorDia(@Query('desde') desde?: string, @Query('hasta') hasta?: string) {
    return this.estadisticas.meGustaPorDia(desde, hasta);
  }
}
