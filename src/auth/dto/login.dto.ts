import { IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @IsString() @IsNotEmpty() usuario: string; // correo o nombre de usuario
  @IsString() @IsNotEmpty() password: string;
}