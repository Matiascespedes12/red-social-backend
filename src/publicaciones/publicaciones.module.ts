import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PublicacionesService } from './publicaciones.service';
import { PublicacionesController } from './publicaciones.controller';
import { ComentariosService } from './comentarios.service';
import { ComentariosController } from './comentarios.controller';
import { GuardadosService } from './guardados.service';
import { GuardadosController } from './guardados.controller';
import { Publicacion, PublicacionSchema } from './schemas/publicacion.schema';
import { Comentario, ComentarioSchema } from './schemas/comentario.schema';
import { User, UserSchema } from '../users/schemas/user.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Publicacion.name, schema: PublicacionSchema },
      { name: Comentario.name, schema: ComentarioSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  providers: [PublicacionesService, ComentariosService, GuardadosService],
  controllers: [GuardadosController, PublicacionesController, ComentariosController],
})
export class PublicacionesModule {}
