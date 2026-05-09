import mongoose, { Schema, Document } from 'mongoose';

interface IVotacao extends Document {
  criador_id: number;
  metadata: any;
  timestamp: Date;
}

const VotacaoSchema: Schema = new Schema({
  criador_id: { type: Number, required: true },
  metadata: { type: Schema.Types.Mixed },
  timestamp: { type: Date, default: Date.now }
});

export const Votacao = mongoose.model<IVotacao>('Votacao', VotacaoSchema, 'votacoes');