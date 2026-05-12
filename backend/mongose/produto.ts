import mongoose, { Schema, Document } from 'mongoose';

interface IProduto extends Document {
    id: number;
    publicacaoId: number | null;  // ← NOVO
    metadata: any;
    timestamp: Date;
}

const ProdutoSchema: Schema = new Schema({
    id: { type: Number, unique: true },
    publicacaoId: { type: Number, default: null },  // ← NOVO
    metadata: { type: Schema.Types.Mixed },
    timestamp: { type: Date, default: Date.now }
});

ProdutoSchema.index({ id: 1 });
ProdutoSchema.index({ publicacaoId: 1 });

export const Produto = mongoose.model<IProduto>('Produto', ProdutoSchema);