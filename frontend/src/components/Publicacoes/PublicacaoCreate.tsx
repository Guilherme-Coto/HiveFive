import { useState } from "react";
import axios from "axios";

interface Props {
  comunidadeId?: number;
  subComunidadeId?: number;
  onCreated: () => void;
}

export const PublicacaoCreate = ({
  comunidadeId,
  subComunidadeId,
  onCreated,
}: Props) => {
  const [mensagem, setMensagem] = useState("");
  const [midia, setMidia] = useState("");
  const [tipo, setTipo] = useState<"publico" | "anonimo">("publico");
  const [loading, setLoading] = useState(false);

  const criar = async (e: React.FormEvent) => {
    e.preventDefault();

    const token = localStorage.getItem("authToken")

    if (!token) {
      alert("Tens de fazer login primeiro.");
      return;
    }

    const payload = JSON.parse(atob(token.split(".")[1]));

    const utilizadorId =
    payload.id ||
    payload.userId ||
    payload.utilizadorId;


    if (!utilizadorId) {
      alert("Utilizador inválido.");
      return;
    }

    setLoading(true);

    try {
      await axios.post(
        "http://localhost:3000/publicacao/",
        {
          mensagem,
          midia: midia || undefined,
          tipo,
          utilizadorId,
          comunidadeId,
          subComunidadeId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      setMensagem("");
      setMidia("");
      setTipo("publico");

      onCreated();
    } catch (error: any) {
      alert(
        error.response?.data?.error ||
          error.response?.data?.errors?.[0]?.message ||
          "Erro ao criar publicação"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={criar}
      className="rounded-2xl border-2 p-5 bg-[#FAEAA0] border-[#3B1F0E] shadow-[4px_4px_0px_#3B1F0E] flex flex-col gap-6"
    >
      <textarea
        value={mensagem}
        onChange={(e) => setMensagem(e.target.value)}
        placeholder="O que queres partilhar?"
        className="min-h-28 rounded-xl border-2 border-[#3B1F0E] p-3 bg-white/70 outline-none"
        maxLength={500}
        required
      />

      <input
        value={midia}
        onChange={(e) => setMidia(e.target.value)}
        placeholder="URL da imagem opcional"
        className="rounded-xl border-2 border-[#3B1F0E] p-3 bg-white/70 outline-none"
      />

      <select
        value={tipo}
        onChange={(e) => setTipo(e.target.value as "publico" | "anonimo")}
        className="rounded-xl border-2 border-[#3B1F0E] p-3 bg-white/70 outline-none"
      >
        <option value="publico">Público</option>
        <option value="anonimo">Anónimo</option>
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