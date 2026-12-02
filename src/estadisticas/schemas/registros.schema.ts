import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

@Schema()
export class Ingreso {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true, index: true })
  usuario: Types.ObjectId;

  @Prop({ default: () => new Date(), index: true })
  fecha: Date;
}
export type IngresoDocument = HydratedDocument<Ingreso>;
export const IngresoSchema = SchemaFactory.createForClass(Ingreso);

@Schema()
export class Visita {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  visitante: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true, index: true })
  visitado: Types.ObjectId;

  @Prop({ default: () => new Date(), index: true })
  fecha: Date;
}
export type VisitaDocument = HydratedDocument<Visita>;
export const VisitaSchema = SchemaFactory.createForClass(Visita);
