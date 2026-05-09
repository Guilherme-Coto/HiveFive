import mongoose, { Schema, Document } from 'mongoose';

interface IPublicacao extends Document {
  metadata: any;
  tipo: string;
  timestamp: Date;
}

const PublicacaoSchema: Schema = new Schema({
  metadata: { type: Schema.Types.Mixed },
  tipo: { type: String, default: "publicacao" },
  timestamp: { type: Date, default: Date.now }
});

export const PublicacaoMongo = mongoose.model<IPublicacao>('Publicacao', PublicacaoSchema);