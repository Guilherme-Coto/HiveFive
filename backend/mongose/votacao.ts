import mongoose, { Schema, Document } from 'mongoose';

interface IVotacao extends Document {
    id: number;              // ← NOVO: ID numérico
    criador_id: number;
    metadata: any;
    timestamp: Date;
}

const VotacaoSchema: Schema = new Schema({
    id: { type: Number, unique: true },  // ← NOVO
    criador_id: { type: Number, required: true },
    metadata: { type: Schema.Types.Mixed },
    timestamp: { type: Date, default: Date.now }
});

VotacaoSchema.index({ id: 1 });

export const Votacao = mongoose.model<IVotacao>('Votacao', VotacaoSchema, 'votacoes');