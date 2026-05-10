import mongoose, { Schema, Document } from 'mongoose';

interface IProduto extends Document {
    id: number;
    metadata: any;
    timestamp: Date;
}

const ProdutoSchema: Schema = new Schema({
    id: { type: Number, unique: true },
    metadata: { type: Schema.Types.Mixed },
    timestamp: { type: Date, default: Date.now }
});

ProdutoSchema.index({ id: 1 });

export const Produto = mongoose.model<IProduto>('Produto', ProdutoSchema);