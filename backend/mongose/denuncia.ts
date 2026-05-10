import mongoose, { Schema, Document } from 'mongoose';

interface IDenuncia extends Document {
    id: number;
    denunciante_id: number;
    metadata: any;
    timestamp: Date;
}

const DenunciaSchema: Schema = new Schema({
    id: { type: Number, unique: true },
    denunciante_id: { type: Number, required: true },
    metadata: { type: Schema.Types.Mixed },
    timestamp: { type: Date, default: Date.now }
});

DenunciaSchema.index({ id: 1 });

export const Denuncia = mongoose.model<IDenuncia>('Denuncia', DenunciaSchema);