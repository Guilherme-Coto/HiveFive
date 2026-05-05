import mongoose, { Schema, Document } from 'mongoose';

interface INotificacao extends Document {
  utilizador_id: number;
  metadata: any;
  timestamp: Date;
}

const NotificacaoSchema: Schema = new Schema({
  utilizador_id: { type: Number, required: true },
  metadata: { type: Schema.Types.Mixed },
  timestamp: { type: Date, default: Date.now }
});

export const Notificacao = mongoose.model<INotificacao>('Notificacao', NotificacaoSchema);