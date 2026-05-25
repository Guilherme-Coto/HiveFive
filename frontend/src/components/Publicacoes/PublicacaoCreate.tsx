import { useState } from "react";
import api from "../../services/api";

interface Props {
  comunidadeId?: number;
  subComunidadeId?: number;
  onCreated: () => void;
}

export const PublicacaoCreate = ({ comunidadeId, subComunidadeId, onCreated }: Props) => {
  const [mensagem, setMensagem] = useState("");
  const [midia, setMidia] = useState("");
  const [tipo, setTipo] = useState("texto");
  const [loading, setLoading] = useState(false);

  const criar = async (e: React.FormEvent) => {
    e.preventDefault();

    const utilizadorId = Number(localStorage.getItem("userId"));

    setLoading(true);
    try {
      await api.post("/publicacao/", {
        mensagem,
        midia: midia || undefined,
        tipo,
        utilizadorId,
        comunidadeId,
        subComunidadeId,
      });

      setMensagem("");
      setMidia("");
      setTipo("texto");
      onCreated();
    } catch (error: any) {
      alert(error.response?.data?.error || "Erro ao criar publicação");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={criar}
      className="rounded-2xl border-2 p-5 bg-[#FAEAA0] border-[#3B1F0E] shadow-[4px_4px_0px_#3B1F0E] flex flex-col gap-3"
    >
      <textarea
        value={mensagem}
        onChange={(e) => setMensagem(e.target.value)}
        placeholder="O que queres partilhar?"
        className="min-h-24 rounded-xl border-2 border-[#3B1F0E] p-3 bg-white/70 outline-none"
        maxLength={500}
        required
      />

      <input
        value={midia}
        onChange={(e) => setMidia(e.target.value)}
        placeholder="Imagem/URL opcional"
        className="rounded-xl border-2 border-[#3B1F0E] p-3 bg-white/70 outline-none"
      />

      <select
        value={tipo}
        onChange={(e) => setTipo(e.target.value)}
        className="rounded-xl border-2 border-[#3B1F0E] p-3 bg-white/70 outline-none"
      >
        <option value="texto">Texto</option>
        <option value="imagem">Imagem</option>
        <option value="link">Link</option>
      </select>

      <button
        disabled={loading}
        className="rounded-full px-5 py-3 border-2 border-[#3B1F0E] bg-[#3B1F0E] text-[#FAEAA0] font-bold"
      >
        {loading ? "A publicar..." : "Publicar"}
      </button>
    </form>
  );
};