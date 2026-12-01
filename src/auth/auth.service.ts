import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { EstadisticasService } from '../estadisticas/estadisticas.service';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private estadisticas: EstadisticasService,
  ) {}

  private async armarRespuesta(user: any) {
    const { password, ...sinPassword } = user.toObject();
    const token = await this.jwtService.signAsync({
      sub: String(user._id),
      perfil: user.perfil,
    });
    return { ...sinPassword, token };
  }

  async registro(dto: RegisterDto, imagenUrl?: string) {
    if (dto.password !== dto.repetirPassword) {
      throw new BadRequestException('Las contraseñas no coinciden');
    }
    if (await this.usersService.existe(dto.correo, dto.nombreUsuario)) {
      throw new ConflictException('El correo o el nombre de usuario ya existen');
    }
    const { repetirPassword, ...resto } = dto;
    const hash = await bcrypt.hash(dto.password, 10);
    const user = await this.usersService.create({
      ...resto,
      fechaNacimiento: new Date(dto.fechaNacimiento),
      password: hash,
      imagenPerfil: imagenUrl,
    });
    return this.armarRespuesta(user);
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByCorreoOrUsuario(dto.usuario);
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Credenciales incorrectas');
    }
    if (!user.activo) {
      throw new ForbiddenException('Tu usuario está deshabilitado');
    }
    await this.estadisticas.registrarIngreso(String(user._id));
    return this.armarRespuesta(user);
  }

  private async usuarioDelToken(userId: string) {
    const user = await this.usersService.findById(userId);
    if (!user || !user.activo) {
      throw new UnauthorizedException('El usuario del token no existe o está deshabilitado');
    }
    return user;
  }

  async autorizar(userId: string) {
    const user = await this.usuarioDelToken(userId);
    const { password, ...sinPassword } = user.toObject();
    return sinPassword;
  }

  async refrescar(userId: string) {
    const user = await this.usuarioDelToken(userId);
    const token = await this.jwtService.signAsync({
      sub: String(user._id),
      perfil: user.perfil,
    });
    return { token };
  }
}
