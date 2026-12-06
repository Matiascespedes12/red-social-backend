import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type PublicacionDocument = HydratedDocument<Publicacion>;

@Schema({ _id: false })
export class MeGusta {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) usuario: Types.ObjectId;
  @Prop({ default: () => new Date() }) fecha: Date;
}
export const MeGustaSchema = SchemaFactory.createForClass(MeGusta);

@Schema({ _id: false })
export class Guardado {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) usuario: Types.ObjectId;
  @Prop({ default: () => new Date() }) fecha: Date;
}
export const GuardadoSchema = SchemaFactory.createForClass(Guardado);

@Schema({ _id: false })
export class Compartido {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) de: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) para: Types.ObjectId;
  @Prop({ default: () => new Date() }) fecha: Date;
}
export const CompartidoSchema = SchemaFactory.createForClass(Compartido);

@Schema({ timestamps: true })
export class Publicacion {
  @Prop({ required: true }) titulo: string;
  @Prop({ required: true }) mensaje: string;
  @Prop() imagen?: string;
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) usuario: Types.ObjectId;
  @Prop({ type: [MeGustaSchema], default: [] }) meGusta: MeGusta[];
  @Prop({ default: 0 }) cantidadMeGusta: number;
  @Prop({ type: [GuardadoSchema], default: [] }) guardados: Guardado[];
  @Prop({ default: 0 }) cantidadGuardados: number;
  @Prop({ type: [CompartidoSchema], default: [], select: false }) compartidos: Compartido[];
  @Prop({ default: 0 }) cantidadCompartidos: number;
  @Prop({ default: true }) activo: boolean;
}

export const PublicacionSchema = SchemaFactory.createForClass(Publicacion);
