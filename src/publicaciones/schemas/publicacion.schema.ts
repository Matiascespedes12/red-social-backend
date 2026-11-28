import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type PublicacionDocument = HydratedDocument<Publicacion>;

@Schema({ _id: false })
export class MeGusta {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) usuario: Types.ObjectId;
  @Prop({ default: () => new Date() }) fecha: Date;
}
export const MeGustaSchema = SchemaFactory.createForClass(MeGusta);

@Schema({ timestamps: true })
export class Publicacion {
  @Prop({ required: true }) titulo: string;
  @Prop({ required: true }) mensaje: string;
  @Prop() imagen?: string;
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) usuario: Types.ObjectId;
  @Prop({ type: [MeGustaSchema], default: [] }) meGusta: MeGusta[];
  @Prop({ default: 0 }) cantidadMeGusta: number;
  @Prop({ default: true }) activo: boolean;
}

export const PublicacionSchema = SchemaFactory.createForClass(Publicacion);