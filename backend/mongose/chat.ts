import mongoose, { Schema, Document } from 'mongoose';

interface IChat extends Document {
  metadata: any; //aqui podem ser guardados quaisquer dados
  evento_id: number; //id do evento a que este chat está associado
  timestamp: Date;
}

const ChatSchema: Schema = new Schema({
  metadata: { type: Schema.Types.Mixed }, //permite inserir quaisquer dados
  evento_id: { type: Number },
  timestamp: { type: Date, default: Date.now }
});

export const Chat = mongoose.model<IChat>('Chat', ChatSchema);