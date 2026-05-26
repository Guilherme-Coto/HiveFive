import { useState } from "react";
import axios from "axios";

interface Props {
  comunidadeId?: number;
  subComunidadeId?: number;
  onCreated: () => void;
}

export const PublicacaoCreate = ({comunidadeId,subComunidadeId,onCreated,}: Props) => {
  const [mensagem, setMensagem] = useState("");
  const [ficheiro, setFicheiro] = useState<File | null>(null);
  const [tipo, setTipo] = useState<"publico" | "anonimo">("publico");
  const [loading, setLoading] = useState(false);

  const criar = async (e: React.FormEvent) => {e.preventDefault();

    const token = localStorage.getItem("authToken") || localStorage.getItem("token");

    if (!token) {
      alert("Tens de fazer login.");
      return;
    }

    const formData = new FormData();

    formData.append("mensagem", mensagem);
    formData.append("tipo", tipo);

    if (comunidadeId) {
      formData.append(
        "comunidadeId",
        String(comunidadeId)
      );
    }

    if (subComunidadeId) {
      formData.append(
        "subComunidadeId",
        String(subComunidadeId)
      );
    }

    if (ficheiro) {
      formData.append("midia", ficheiro);
    }

    setLoading(true);

    try {
      await axios.post(
        "http://localhost:3000/publicacao/",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMensagem("");
      setFicheiro(null);
      setTipo("publico");

      onCreated();

    } catch (error: any) {
      console.error(error);

      alert(
        error.response?.data?.error ||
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
        onChange={(e) =>
          setMensagem(e.target.value)
        }
        placeholder="O que queres partilhar?"
        className="min-h-28 rounded-xl border-2 border-[#3B1F0E] p-3 bg-white/70 outline-none"
        maxLength={500}
        required
      />

      <input
        type="file"
        accept="image/*"
        onChange={(e) =>
          setFicheiro(
            e.target.files?.[0] || null
          )
        }
        className="rounded-xl border-2 border-[#3B1F0E] p-3 bg-white/70 outline-none"
      />

      {ficheiro && (
        <p className="text-sm font-semibold text-[#3B1F0E]">
          Imagem selecionada: {ficheiro.name}
        </p>
      )}

      <select
        value={tipo}
        onChange={(e) =>
          setTipo(
            e.target.value as
              | "publico"
              | "anonimo"
          )
        }
        className="rounded-xl border-2 border-[#3B1F0E] p-3 bg-white/70 outline-none"
      >
        <option value="publico">
          Público
        </option>

        <option value="anonimo">
          Anónimo
        </option>
      </select>

      <button
        disabled={loading}
        className="rounded-full px-5 py-3 border-2 border-[#3B1F0E] bg-[#3B1F0E] text-[#FAEAA0] font-bold"
      >
        {loading
          ? "A publicar..."
          : "Publicar"}
      </button>
    </form>
  );
};