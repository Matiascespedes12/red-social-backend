import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Comentario, ComentarioDocument } from '../publicaciones/schemas/comentario.schema';
import { Publicacion, PublicacionDocument } from '../publicaciones/schemas/publicacion.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { Ingreso, IngresoDocument, Visita, VisitaDocument } from './schemas/registros.schema';

const ZONA = 'America/Argentina/Buenos_Aires';

export type Punto = { etiqueta: string; cantidad: number };

@Injectable()
export class EstadisticasService {
  constructor(
    @InjectModel(Ingreso.name) private ingresoModel: Model<IngresoDocument>,
    @InjectModel(Visita.name) private visitaModel: Model<VisitaDocument>,
    @InjectModel(Publicacion.name) private publicacionModel: Model<PublicacionDocument>,
    @InjectModel(Comentario.name) private comentarioModel: Model<ComentarioDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async registrarIngreso(usuarioId: string) {
    await this.ingresoModel.create({ usuario: new Types.ObjectId(usuarioId) });
  }

  async registrarVisita(visitanteId: string, visitadoId: string) {
    if (String(visitanteId) === String(visitadoId)) return;
    await this.visitaModel.create({
      visitante: new Types.ObjectId(visitanteId),
      visitado: new Types.ObjectId(visitadoId),
    });
  }

  private rango(desde?: string, hasta?: string) {
    const fin = hasta ? new Date(`${hasta}T23:59:59.999-03:00`) : new Date();
    const ini = desde
      ? new Date(`${desde}T00:00:00-03:00`)
      : new Date(fin.getTime() - 29 * 24 * 60 * 60 * 1000);
    if (isNaN(ini.getTime()) || isNaN(fin.getTime())) {
      throw new BadRequestException('Las fechas deben tener el formato AAAA-MM-DD');
    }
    if (ini > fin) {
      throw new BadRequestException('La fecha "desde" no puede ser posterior a "hasta"');
    }
    return { ini, fin };
  }

  private nombreDeUsuario(): any[] {
    return [
      {
        $lookup: {
          from: this.userModel.collection.name,
          localField: '_id',
          foreignField: '_id',
          as: 'u',
        },
      },
      {
        $project: {
          _id: 0,
          cantidad: 1,
          etiqueta: { $ifNull: [{ $arrayElemAt: ['$u.nombreUsuario', 0] }, 'desconocido'] },
        },
      },
      { $sort: { cantidad: -1 } },
    ];
  }

  private porDia(campo: string): any[] {
    return [
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: campo, timezone: ZONA } },
          cantidad: { $sum: 1 },
        },
      },
      { $project: { _id: 0, etiqueta: '$_id', cantidad: 1 } },
      { $sort: { etiqueta: 1 } },
    ];
  }

  publicacionesPorUsuario(desde?: string, hasta?: string): Promise<Punto[]> {
    const { ini, fin } = this.rango(desde, hasta);
    return this.publicacionModel.aggregate<Punto>([
      { $match: { createdAt: { $gte: ini, $lte: fin } } },
      { $group: { _id: '$usuario', cantidad: { $sum: 1 } } },
      ...this.nombreDeUsuario(),
    ]);
  }

  comentariosPorDia(desde?: string, hasta?: string): Promise<Punto[]> {
    const { ini, fin } = this.rango(desde, hasta);
    return this.comentarioModel.aggregate<Punto>([
      { $match: { createdAt: { $gte: ini, $lte: fin } } },
      ...this.porDia('$createdAt'),
    ]);
  }

  comentariosPorPublicacion(desde?: string, hasta?: string): Promise<Punto[]> {
    const { ini, fin } = this.rango(desde, hasta);
    return this.comentarioModel.aggregate<Punto>([
      { $match: { createdAt: { $gte: ini, $lte: fin } } },
      { $group: { _id: '$publicacion', cantidad: { $sum: 1 } } },
      {
        $lookup: {
          from: this.publicacionModel.collection.name,
          localField: '_id',
          foreignField: '_id',
          as: 'p',
        },
      },
      {
        $project: {
          _id: 0,
          cantidad: 1,
          etiqueta: { $ifNull: [{ $arrayElemAt: ['$p.titulo', 0] }, 'sin título'] },
        },
      },
      { $sort: { cantidad: -1 } },
    ]);
  }

  ingresosPorUsuario(desde?: string, hasta?: string): Promise<Punto[]> {
    const { ini, fin } = this.rango(desde, hasta);
    return this.ingresoModel.aggregate<Punto>([
      { $match: { fecha: { $gte: ini, $lte: fin } } },
      { $group: { _id: '$usuario', cantidad: { $sum: 1 } } },
      ...this.nombreDeUsuario(),
    ]);
  }

  visitasAMiPerfil(usuarioId: string, desde?: string, hasta?: string): Promise<Punto[]> {
    const { ini, fin } = this.rango(desde, hasta);
    return this.visitaModel.aggregate<Punto>([
      {
        $match: {
          visitado: new Types.ObjectId(usuarioId),
          visitante: { $ne: new Types.ObjectId(usuarioId) },
          fecha: { $gte: ini, $lte: fin },
        },
      },
      ...this.porDia('$fecha'),
    ]);
  }

  meGustaPorDia(desde?: string, hasta?: string): Promise<Punto[]> {
    const { ini, fin } = this.rango(desde, hasta);
    return this.publicacionModel.aggregate<Punto>([
      { $unwind: '$meGusta' },
      { $match: { 'meGusta.fecha': { $gte: ini, $lte: fin } } },
      ...this.porDia('$meGusta.fecha'),
    ]);
  }
}
