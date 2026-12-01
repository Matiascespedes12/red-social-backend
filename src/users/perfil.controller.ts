import { Controller, Get, Param, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { EstadisticasService } from '../estadisticas/estadisticas.service';
import { UsersService } from './users.service';

@Controller('perfil')
@UseGuards(JwtAuthGuard)
export class PerfilController {
  constructor(
    private usersService: UsersService,
    private estadisticas: EstadisticasService,
  ) {}

  @Get(':id')
  async ver(@Param('id') id: string, @Req() req: any) {
    const user = await this.usersService.perfilPublico(id);
    await this.estadisticas.registrarVisita(req.user.sub, id);
    return user;
  }
}
