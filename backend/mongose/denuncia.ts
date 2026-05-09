import mongoose, { Schema, Document } from 'mongoose';

interface IDenuncia extends Document {
  denunciante_id: number;
  metadata: any;
  timestamp: Date;
}

const DenunciaSchema: Schema = new Schema({
  denunciante_id: { type: Number, required: true },
  metadata: { type: Schema.Types.Mixed },
  timestamp: { type: Date, default: Date.now }
});

export const Denuncia = mongoose.model<IDenuncia>('Denuncia', DenunciaSchema);