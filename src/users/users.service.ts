import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { isValidObjectId, Model } from 'mongoose';
import { RegisterDto } from '../auth/dto/register.dto';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  create(data: Partial<User>) {
    return this.userModel.create(data);
  }

  findById(id: string) {
    return this.userModel.findById(id).exec();
  }

  findByCorreoOrUsuario(valor: string) {
    return this.userModel
      .findOne({ $or: [{ correo: valor.toLowerCase() }, { nombreUsuario: valor }] })
      .exec();
  }

  existe(correo: string, nombreUsuario: string) {
    return this.userModel
      .findOne({ $or: [{ correo: correo.toLowerCase() }, { nombreUsuario }] })
      .exec();
  }

  async perfilPublico(id: string) {
    if (!isValidObjectId(id)) {
      throw new BadRequestException('El id de usuario no es válido');
    }
    const user = await this.userModel.findById(id).select('-password');
    if (!user) throw new NotFoundException('El usuario no existe');
    return user;
  }

  async listar(offset = 0, limit = 10) {
    const [items, total] = await Promise.all([
      this.userModel
        .find()
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(offset)
        .limit(limit),
      this.userModel.countDocuments(),
    ]);
    return { items, total };
  }

  async crearDesdeAdmin(dto: RegisterDto, perfil: string | undefined, imagenUrl?: string) {
    const perfilFinal = perfil || 'usuario';
    if (!['usuario', 'administrador'].includes(perfilFinal)) {
      throw new BadRequestException('El perfil debe ser usuario o administrador');
    }
    if (dto.password !== dto.repetirPassword) {
      throw new BadRequestException('Las contraseñas no coinciden');
    }
    if (await this.existe(dto.correo, dto.nombreUsuario)) {
      throw new ConflictException('El correo o el nombre de usuario ya existen');
    }
    const { repetirPassword, ...resto } = dto;
    const hash = await bcrypt.hash(dto.password, 10);
    const user = await this.create({
      ...resto,
      fechaNacimiento: new Date(dto.fechaNacimiento),
      password: hash,
      imagenPerfil: imagenUrl,
      perfil: perfilFinal,
    });
    const { password, ...sinPassword } = user.toObject();
    return sinPassword;
  }

  async actualizarPerfil(
    id: string,
    datos: { nombre?: string; apellido?: string; descripcion?: string; fechaNacimiento?: string },
    imagenUrl?: string,
  ) {
    const cambios: Record<string, any> = {};
    for (const campo of ['nombre', 'apellido'] as const) {
      const valor = datos[campo]?.trim();
      if (datos[campo] !== undefined) {
        if (!valor) throw new BadRequestException(`El campo ${campo} no puede estar vacío`);
        cambios[campo] = valor;
      }
    }
    if (datos.descripcion !== undefined) cambios.descripcion = datos.descripcion.trim();
    if (datos.fechaNacimiento) {
      const fecha = new Date(datos.fechaNacimiento);
      if (isNaN(fecha.getTime())) throw new BadRequestException('La fecha de nacimiento no es válida');
      cambios.fechaNacimiento = fecha;
    }
    if (imagenUrl) cambios.imagenPerfil = imagenUrl;

    const user = await this.userModel
      .findByIdAndUpdate(id, cambios, { new: true })
      .select('-password');
    if (!user) throw new NotFoundException('El usuario no existe');
    return user;
  }

  async listarParaCompartir(excluirId: string, buscar?: string) {
    const filtro: any = { activo: true, _id: { $ne: excluirId } };
    if (buscar?.trim()) {
      const texto = buscar.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filtro.nombreUsuario = { $regex: texto, $options: 'i' };
    }
    return this.userModel
      .find(filtro)
      .select('nombreUsuario nombre apellido imagenPerfil')
      .sort({ nombreUsuario: 1 })
      .limit(50);
  }

  async cambiarEstado(id: string, activo: boolean, solicitanteId: string) {
    if (!isValidObjectId(id)) {
      throw new BadRequestException('El id de usuario no es válido');
    }
    if (!activo && id === solicitanteId) {
      throw new BadRequestException('No podés deshabilitarte a vos mismo');
    }
    const user = await this.userModel
      .findByIdAndUpdate(id, { activo }, { new: true })
      .select('-password');
    if (!user) throw new NotFoundException('El usuario no existe');
    return user;
  }
}
