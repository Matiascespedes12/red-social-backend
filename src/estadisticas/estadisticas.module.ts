import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Comentario, ComentarioSchema } from '../publicaciones/schemas/comentario.schema';
import { Publicacion, PublicacionSchema } from '../publicaciones/schemas/publicacion.schema';
import { User, UserSchema } from '../users/schemas/user.schema';
import { EstadisticasController } from './estadisticas.controller';
import { EstadisticasService } from './estadisticas.service';
import { Ingreso, IngresoSchema, Visita, VisitaSchema } from './schemas/registros.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Ingreso.name, schema: IngresoSchema },
      { name: Visita.name, schema: VisitaSchema },
      { name: Publicacion.name, schema: PublicacionSchema },
      { name: Comentario.name, schema: ComentarioSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  providers: [EstadisticasService],
  controllers: [EstadisticasController],
  exports: [EstadisticasService],
})
export class EstadisticasModule {}
