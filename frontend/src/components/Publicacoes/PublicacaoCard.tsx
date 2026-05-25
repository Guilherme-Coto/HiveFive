import { useState } from "react";
import api from "../../services/api";

export interface Publicacao {
  id?: number;
  publicacaoId?: number;
  mensagem: string;
  midia?: string;
  tipo: string;
  total_likes?: number;
  utilizadorId: number;
  comunidadeId?: number;
  subComunidadeId?: number;
}

interface Props {
  publicacao: Publicacao;
  onChanged?: () => void;
}

export const PublicacaoCard = ({ publicacao, onChanged }: Props) => {
  const id = publicacao.id ?? publicacao.publicacaoId;
  const [loading, setLoading] = useState(false);

  const like = async () => {
    if (!id) return;
    setLoading(true);
    try {
      await api.post(`/like/${id}`);
      onChanged?.();
    } finally {
      setLoading(false);
    }
  };

  const salvar = async () => {
    if (!id) return;
    setLoading(true);
    try {
      await api.post(`/salvos/${id}`);
      onChanged?.();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border-2 p-5 bg-[#FAEAA0] border-[#3B1F0E] shadow-[4px_4px_0px_#3B1F0E]">
      <p className="text-[#3B1F0E] font-semibold whitespace-pre-wrap">
        {publicacao.mensagem}
      </p>

      {publicacao.midia && (
        <img
          src={publicacao.midia.startsWith("http") ? publicacao.midia : `http://localhost:3000/${publicacao.midia}`}
          className="mt-4 rounded-xl border-2 border-[#3B1F0E] max-h-80 w-full object-cover"
        />
      )}

      <div className="flex items-center gap-3 mt-4">
        <button
          disabled={loading}
          onClick={like}
          className="rounded-full px-4 py-2 border-2 border-[#3B1F0E] bg-[#3B1F0E] text-[#FAEAA0] font-bold"
        >
          👍 {publicacao.total_likes ?? 0}
        </button>

        <button
          disabled={loading}
          onClick={salvar}
          className="rounded-full px-4 py-2 border-2 border-[#3B1F0E] bg-[#FAEAA0] text-[#3B1F0E] font-bold"
        >
          🔖 Guardar
        </button>
      </div>
    </div>
  );
};