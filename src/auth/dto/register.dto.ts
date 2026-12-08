import { Transform } from 'class-transformer';
import { IsDateString, IsEmail, IsNotEmpty, IsOptional, IsString, Matches, MinLength } from 'class-validator';
import { recortar } from '../../common/recortar';

export class RegisterDto {
  @Transform(recortar) @IsString() @IsNotEmpty({ message: 'El nombre no puede estar vacío' }) nombre: string;
  @Transform(recortar) @IsString() @IsNotEmpty({ message: 'El apellido no puede estar vacío' }) apellido: string;
  @Transform(recortar) @IsEmail() correo: string;

  @Transform(recortar)
  @IsString()
  @MinLength(3, { message: 'El nombre de usuario debe tener al menos 3 caracteres' })
  @Matches(/^\S+$/, { message: 'El nombre de usuario no puede tener espacios' })
  nombreUsuario: string;

  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @Matches(/(?=.*[A-Z])(?=.*\d)/, { message: 'Debe tener al menos una mayúscula y un número' })
  password: string;

  @IsString() repetirPassword: string;
  @IsDateString() fechaNacimiento: string;
  @Transform(recortar) @IsOptional() @IsString() descripcion?: string;
}
