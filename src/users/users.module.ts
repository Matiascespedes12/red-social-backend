import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EstadisticasModule } from '../estadisticas/estadisticas.module';
import { User, UserSchema } from './schemas/user.schema';
import { PerfilController } from './perfil.controller';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    EstadisticasModule,
  ],
  providers: [UsersService],
  controllers: [UsersController, PerfilController],
  exports: [UsersService],
})
export class UsersModule {}
