import mongoose, { Schema, Document } from 'mongoose';

interface IProduto extends Document {
  metadata: any;
  timestamp: Date;
}

const ProdutoSchema: Schema = new Schema({
  metadata: { type: Schema.Types.Mixed },
  timestamp: { type: Date, default: Date.now }
});

export const Produto = mongoose.model<IProduto>('Produto', ProdutoSchema);