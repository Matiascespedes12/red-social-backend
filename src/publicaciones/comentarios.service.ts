import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { Comentario, ComentarioDocument } from './schemas/comentario.schema';
import { Publicacion, PublicacionDocument } from './schemas/publicacion.schema';

@Injectable()
export class ComentariosService {
  constructor(
    @InjectModel(Comentario.name) private comentarioModel: Model<ComentarioDocument>,
    @InjectModel(Publicacion.name) private publicacionModel: Model<PublicacionDocument>,
  ) {}

  private async validarPublicacion(id: string) {
    if (!isValidObjectId(id)) {
      throw new BadRequestException('El id de la publicación no es válido');
    }
    const existe = await this.publicacionModel.exists({ _id: id, activo: true });
    if (!existe) throw new NotFoundException('La publicación no existe');
  }

  private validarMensaje(mensaje: string) {
    if (!mensaje?.trim()) {
      throw new BadRequestException('El comentario no puede estar vacío');
    }
    return mensaje.trim();
  }

  async listar(publicacionId: string, offset = 0, limit = 5) {
    await this.validarPublicacion(publicacionId);
    const filtro = { publicacion: publicacionId };
    const [items, total] = await Promise.all([
      this.comentarioModel
        .find(filtro)
        .sort({ createdAt: -1 })
        .skip(offset)
        .limit(limit)
        .populate('usuario', 'nombreUsuario imagenPerfil'),
      this.comentarioModel.countDocuments(filtro),
    ]);
    return { items, total };
  }

  async crear(publicacionId: string, usuarioId: string, mensaje: string) {
    await this.validarPublicacion(publicacionId);
    const texto = this.validarMensaje(mensaje);
    const comentario = await this.comentarioModel.create({
      publicacion: publicacionId,
      usuario: usuarioId,
      mensaje: texto,
    });
    return comentario.populate('usuario', 'nombreUsuario imagenPerfil');
  }

  async modificar(comentarioId: string, usuarioId: string, mensaje: string) {
    if (!isValidObjectId(comentarioId)) {
      throw new BadRequestException('El id del comentario no es válido');
    }
    const texto = this.validarMensaje(mensaje);
    const comentario = await this.comentarioModel.findById(comentarioId);
    if (!comentario) throw new NotFoundException('El comentario no existe');
    await this.validarPublicacion(comentario.publicacion.toString());
    if (comentario.usuario.toString() !== usuarioId) {
      throw new ForbiddenException('Solo el autor puede editar el comentario');
    }
    comentario.mensaje = texto;
    comentario.modificado = true;
    await comentario.save();
    return comentario.populate('usuario', 'nombreUsuario imagenPerfil');
  }
}



