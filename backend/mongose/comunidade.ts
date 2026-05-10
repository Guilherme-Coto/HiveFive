import mongoose, { Schema, Document } from 'mongoose';

interface IComunidade extends Document {
  metadata: any; //aqui podem ser guardados quaisquer dados
  tipo: string;
  timestamp: Date;
}

const ComunidadeSchema: Schema = new Schema({
  metadata: { type: Schema.Types.Mixed }, //permite inserir quaisquer dados
  tipo: { type: String, default: "comunidade" }, //Se é comunidade ou subcomunidade
  estado: { type: String, default: "espera"}, //ou está em espera ou aberta
  timestamp: { type: Date, default: Date.now }
});

export const Comunidade = mongoose.model<IComunidade>('Comunidade', ComunidadeSchema);