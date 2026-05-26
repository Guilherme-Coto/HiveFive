import { useState } from "react";
import axios from "axios";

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
  utilizador?: {
    id: number;
    nome?: string;
    username?: string;
    email?: string;
  };
}

interface Props {
  publicacao: Publicacao;
  onChanged?: () => void;
  nomeDonoPerfil?: string;
}

export const PublicacaoCard = ({ publicacao, onChanged, nomeDonoPerfil }: Props) => {
  const id = publicacao.id ?? publicacao.publicacaoId;
  const nome = publicacao.utilizador?.nome || publicacao.user?.nome || nomeDonoPerfil || "Utilizador";
  const primeiraLetra = nome.charAt(0).toUpperCase();
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  const like = async () => {
    if (!id) return;

    setLoading(true);

    try {
      await axios.post(
        `http://localhost:3000/like/${id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      onChanged?.();
    } finally {
      setLoading(false);
    }
  };

  const salvar = async () => {
    if (!id) return;

    setLoading(true);

    try {
      await axios.post(
        `http://localhost:3000/salvos/${id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      onChanged?.();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border-2 p-5 bg-[#FAEAA0] border-[#3B1F0E] shadow-[4px_4px_0px_#3B1F0E]">
      <div className="mb-3 flex items-center gap-2">
        <div className="w-9 h-9 rounded-full bg-[#3B1F0E] text-[#FAEAA0] flex items-center justify-center font-bold">
          {primeiraLetra}
        </div>

        <div>
          <p className="font-bold text-[#3B1F0E]">
            {publicacao.tipo === "anonimo" ? "Anónimo": publicacao.utilizador?.nome}
          </p>
        </div>
      </div>
      
      <p className="text-[#3B1F0E] font-semibold whitespace-pre-wrap">
        {publicacao.mensagem}
      </p>

      {publicacao.midia && (
        <img
          src={publicacao.midia}
          className="mt-4 rounded-xl border-2 border-[#3B1F0E] max-h-80 w-full object-cover"
        />
      )}

      <div className="flex gap-3 mt-4">
        <button
          onClick={like}
          disabled={loading}
          className="rounded-full px-4 py-2 border-2 border-[#3B1F0E] bg-[#3B1F0E] text-[#FAEAA0] font-bold"
        >
          👍 {publicacao.total_likes ?? 0}
        </button>

        <button
          onClick={salvar}
          disabled={loading}
          className="rounded-full px-4 py-2 border-2 border-[#3B1F0E] bg-[#FAEAA0] text-[#3B1F0E] font-bold"
        >
          🔖 Guardar
        </button>
      </div>
    </div>
  );
};