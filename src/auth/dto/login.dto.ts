import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString } from 'class-validator';
import { recortar } from '../../common/recortar';

export class LoginDto {
  @Transform(recortar)
  @IsString()
  @IsNotEmpty({ message: 'Ingresá tu usuario o correo' })
  usuario: string; // correo o nombre de usuario

  @IsString()
  @IsNotEmpty({ message: 'Ingresá tu contraseña' })
  password: string;
}
