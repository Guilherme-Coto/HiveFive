import mongoose, { Schema, Document } from 'mongoose';

interface INotificacao extends Document {
    id: number;
    utilizador_id: number;
    metadata: any;
    timestamp: Date;
}

const NotificacaoSchema: Schema = new Schema({
    id: { type: Number, unique: true }, 
    utilizador_id: { type: Number, required: true },
    metadata: { type: Schema.Types.Mixed },
    timestamp: { type: Date, default: Date.now }
});

// Criar índice para pesquisa por id
NotificacaoSchema.index({ id: 1 });

export const Notificacao = mongoose.model<INotificacao>('Notificacao', NotificacaoSchema);