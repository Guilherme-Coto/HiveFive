import mongoose from 'mongoose';

const counterSchema = new mongoose.Schema({
    _id: { type: String, required: true },
    sequence_value: { type: Number, default: 0 }
});

const Counter = mongoose.model('Counter', counterSchema);

export const getNextSequenceValue = async (sequenceName: string): Promise<number> => {
    const counter = await Counter.findOneAndUpdate(
        { _id: sequenceName },
        { $inc: { sequence_value: 1 } },
        { returnDocument: 'after', upsert: true }
    );
    return counter.sequence_value;
};

// Inicializar os contadores (correr uma vez)
export const initCounters = async () => {
    const counters = ['notificacao_id', 'denuncia_id', 'votacao_id', 'produto_id'];
    for (const counter of counters) {
        await Counter.findOneAndUpdate(
            { _id: counter },
            { $setOnInsert: { sequence_value: 0 } },
            { upsert: true }
        );
    }
    console.log('Contadores inicializados');
};