import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model, Types } from 'mongoose';
import { Publicacion, PublicacionDocument } from './schemas/publicacion.schema';
import { User, UserDocument } from '../users/schemas/user.schema';

@Injectable()
export class GuardadosService {
  constructor(
    @InjectModel(Publicacion.name) private publicacionModel: Model<PublicacionDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  private validarId(id: string, texto = 'la publicación') {
    if (!isValidObjectId(id)) {
      throw new BadRequestException(`El id de ${texto} no es válido`);
    }
  }

  async guardar(id: string, usuarioId: string) {
    this.validarId(id);
    const pub = await this.publicacionModel.findOneAndUpdate(
      { _id: id, activo: true, 'guardados.usuario': { $ne: new Types.ObjectId(usuarioId) } },
      {
        $push: { guardados: { usuario: new Types.ObjectId(usuarioId), fecha: new Date() } },
        $inc: { cantidadGuardados: 1 },
      },
      { new: true },
    );
    if (!pub) {
      const existe = await this.publicacionModel.exists({ _id: id, activo: true });
      if (!existe) throw new NotFoundException('La publicación no existe');
      throw new ConflictException('Ya guardaste esta publicación');
    }
    return { guardada: true, cantidadGuardados: pub.cantidadGuardados };
  }

  async quitarGuardado(id: string, usuarioId: string) {
    this.validarId(id);
    const pub = await this.publicacionModel.findOneAndUpdate(
      { _id: id, activo: true, 'guardados.usuario': new Types.ObjectId(usuarioId) },
      {
        $pull: { guardados: { usuario: new Types.ObjectId(usuarioId) } },
        $inc: { cantidadGuardados: -1 },
      },
      { new: true },
    );
    if (!pub) {
      const existe = await this.publicacionModel.exists({ _id: id, activo: true });
      if (!existe) throw new NotFoundException('La publicación no existe');
      throw new ConflictException('Esta publicación no estaba guardada');
    }
    return { guardada: false, cantidadGuardados: pub.cantidadGuardados };
  }

  async compartir(id: string, deId: string, paraId: string) {
    this.validarId(id);
    if (!paraId || !isValidObjectId(paraId)) {
      throw new BadRequestException('El usuario destinatario no es válido');
    }
    if (paraId === deId) {
      throw new BadRequestException('No podés compartirte una publicación a vos mismo');
    }
    const destinatario = await this.userModel.exists({ _id: paraId, activo: true });
    if (!destinatario) throw new NotFoundException('El usuario destinatario no existe');

    const de = new Types.ObjectId(deId);
    const para = new Types.ObjectId(paraId);
    const pub = await this.publicacionModel.findOneAndUpdate(
      {
        _id: id,
        activo: true,
        compartidos: { $not: { $elemMatch: { de, para } } },
      },
      {
        $push: { compartidos: { de, para, fecha: new Date() } },
        $inc: { cantidadCompartidos: 1 },
      },
      { new: true },
    );
    if (!pub) {
      const existe = await this.publicacionModel.exists({ _id: id, activo: true });
      if (!existe) throw new NotFoundException('La publicación no existe');
      throw new ConflictException('Ya le compartiste esta publicación a ese usuario');
    }
    return { mensaje: 'Publicación compartida', cantidadCompartidos: pub.cantidadCompartidos };
  }

  async listarGuardadas(usuarioId: string, offset = 0, limit = 10) {
    const filtro = { activo: true, 'guardados.usuario': new Types.ObjectId(usuarioId) };
    const [items, total] = await Promise.all([
      this.publicacionModel
        .find(filtro)
        .sort({ createdAt: -1 })
        .skip(offset)
        .limit(limit)
        .populate('usuario', 'nombreUsuario imagenPerfil'),
      this.publicacionModel.countDocuments(filtro),
    ]);
    return { items, total };
  }

  async listarCompartidas(usuarioId: string, offset = 0, limit = 10) {
    const yo = new Types.ObjectId(usuarioId);
    const filtro = { activo: true, 'compartidos.para': yo };
    const [docs, total] = await Promise.all([
      this.publicacionModel
        .find(filtro)
        .select('+compartidos')
        .sort({ createdAt: -1 })
        .skip(offset)
        .limit(limit)
        .populate('usuario', 'nombreUsuario imagenPerfil')
        .populate('compartidos.de', 'nombreUsuario imagenPerfil'),
      this.publicacionModel.countDocuments(filtro),
    ]);
    const items = docs.map((d) => {
      const obj: any = d.toObject();
      obj.compartidoPor = (obj.compartidos ?? [])
        .filter((c: any) => String(c.para) === String(yo))
        .map((c: any) => ({ usuario: c.de, fecha: c.fecha }));
      delete obj.compartidos;
      return obj;
    });
    return { items, total };
  }
}
