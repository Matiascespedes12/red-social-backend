import { IsDateString, IsEmail, IsNotEmpty, IsOptional, IsString, Matches, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString() @IsNotEmpty() nombre: string;
  @IsString() @IsNotEmpty() apellido: string;
  @IsEmail() correo: string;
  @IsString() @MinLength(3) nombreUsuario: string;

  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @Matches(/(?=.*[A-Z])(?=.*\d)/, { message: 'Debe tener al menos una mayúscula y un número' })
  password: string;

  @IsString() repetirPassword: string;
  @IsDateString() fechaNacimiento: string;
  @IsOptional() @IsString() descripcion?: string;
}

