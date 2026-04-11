import mongoose, { Schema, Document } from 'mongoose';

interface IComunidade extends Document {
  comunidadeId: string;
  action: string; //a ação
  metadata: any; //aqui podem ser guardados quaisquer dados
  timestamp: Date;
}

const ComunidadeSchema: Schema = new Schema({
  comunidadeId: { type: String, required: true },
  action: { type: String, required: true },
  metadata: { type: Schema.Types.Mixed }, //permite inserir quaisquer dados
  timestamp: { type: Date, default: Date.now }
});

export const Comunidade = mongoose.model<IComunidade>('Comunidade', ComunidadeSchema);