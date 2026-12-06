import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { Publicacion, PublicacionDocument } from './schemas/publicacion.schema';

@Injectable()
export class PublicacionesService {
  constructor(
    @InjectModel(Publicacion.name)
    private publicacionModel: Model<PublicacionDocument>,
  ) {}

  async crear(usuarioId: string, titulo: string, mensaje: string, imagen?: string) {
    if (!titulo?.trim() || !mensaje?.trim()) {
      throw new BadRequestException('El título y el mensaje son obligatorios');
    }
    return this.publicacionModel.create({
      titulo: titulo.trim(),
      mensaje: mensaje.trim(),
      imagen,
      usuario: usuarioId,
    });
  }

  async listar(orden?: string, usuario?: string, offset = 0, limit = 10) {
    const filtro: any = { activo: true };
    if (usuario) {
      if (!isValidObjectId(usuario)) {
        throw new BadRequestException('El id de usuario no es válido');
      }
      filtro.usuario = usuario;
    }
    const ordenes: Record<string, any> = {
      meGusta: { cantidadMeGusta: -1, createdAt: -1 },
      guardados: { cantidadGuardados: -1, createdAt: -1 },
      compartidos: { cantidadCompartidos: -1, createdAt: -1 },
    };
    const sort = ordenes[orden ?? ""] ?? { createdAt: -1 };

    const [items, total] = await Promise.all([
      this.publicacionModel
        .find(filtro)
        .sort(sort)
        .skip(offset)
        .limit(limit)
        .populate('usuario', 'nombreUsuario imagenPerfil'),
      this.publicacionModel.countDocuments(filtro),
    ]);
    return { items, total };
  }

  private validarId(id: string) {
    if (!isValidObjectId(id)) {
      throw new BadRequestException('El id de la publicación no es válido');
    }
  }

  async obtener(id: string) {
    this.validarId(id);
    const pub = await this.publicacionModel
      .findOne({ _id: id, activo: true })
      .populate('usuario', 'nombreUsuario imagenPerfil');
    if (!pub) throw new NotFoundException('La publicación no existe');
    return pub;
  }

  async darMeGusta(id: string, usuarioId: string) {
    this.validarId(id);
    const pub = await this.publicacionModel.findOneAndUpdate(
      { _id: id, activo: true, 'meGusta.usuario': { $ne: usuarioId } },
      {
        $push: { meGusta: { usuario: usuarioId, fecha: new Date() } },
        $inc: { cantidadMeGusta: 1 },
      },
      { new: true },
    );
    if (!pub) {
      const existe = await this.publicacionModel.exists({ _id: id, activo: true });
      if (!existe) throw new NotFoundException('La publicación no existe');
      throw new ConflictException('Ya le diste me gusta a esta publicación');
    }
    return pub;
  }

  async quitarMeGusta(id: string, usuarioId: string) {
    this.validarId(id);
    const pub = await this.publicacionModel.findOneAndUpdate(
      { _id: id, activo: true, 'meGusta.usuario': usuarioId },
      {
        $pull: { meGusta: { usuario: usuarioId } },
        $inc: { cantidadMeGusta: -1 },
      },
      { new: true },
    );
    if (!pub) {
      const existe = await this.publicacionModel.exists({ _id: id, activo: true });
      if (!existe) throw new NotFoundException('La publicación no existe');
      throw new ConflictException('No le habías dado me gusta a esta publicación');
    }
    return pub;
  }

  async eliminar(id: string, user: { sub: string; perfil: string }) {
    this.validarId(id);
    const pub = await this.publicacionModel.findOne({ _id: id, activo: true });
    if (!pub) throw new NotFoundException('La publicación no existe');
    if (pub.usuario.toString() !== user.sub && user.perfil !== 'administrador') {
      throw new ForbiddenException('Solo el autor o un administrador puede eliminarla');
    }
    pub.activo = false;
    await pub.save();
    return { mensaje: 'Publicación eliminada' };
  }
}



