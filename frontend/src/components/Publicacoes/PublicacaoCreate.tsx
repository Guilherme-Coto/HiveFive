import { useState } from "react";
import axios from "axios";

interface Props {
  comunidadeId?: number;
  subComunidadeId?: number;
  onCreated: () => void;
}

interface Alerta {
  mensagem: string;
  tipo: 'sucesso' | 'erro';
}

export const PublicacaoCreate = ({comunidadeId,subComunidadeId,onCreated,}: Props) => {
  const [mensagem, setMensagem] = useState("");
  const [ficheiro, setFicheiro] = useState<File | null>(null);
  const [tipo, setTipo] = useState<"publico" | "anonimo">("publico");
  const [loading, setLoading] = useState(false);

  const [alerta, setAlerta] = useState<Alerta | null>(null);
  const mostrarAlerta = (mensagem: string, tipo: 'sucesso' | 'erro') => {
    setAlerta({ mensagem, tipo });
    setTimeout(() => setAlerta(null), 3000);
  };
  const criar = async (e: React.FormEvent) => {e.preventDefault();

    const token = localStorage.getItem("authToken") || localStorage.getItem("token");

    if (!token) {
      mostrarAlerta("Tens de fazer login para publicar.", "erro");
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
      mostrarAlerta("Publicação criada com sucesso! 🐝", "sucesso");
      onCreated();
    } catch (error: any) {
      mostrarAlerta(error.response?.data?.error || "Erro ao criar publicação", "erro");
    } finally {
      setLoading(false);
    }
  };

  return (
      <>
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
    {alerta && alerta.tipo && (
          <div className="fixed bottom-5 right-5 z-50 animate-slideUp">
            <div className={`px-6 py-4 rounded-xl border-4 shadow-[4px_4px_0px_0px_rgba(79,49,25,0.15)] text-base font-black flex items-center gap-3 transition-all duration-300 max-w-md ${
              alerta.tipo === 'sucesso'
                ? 'bg-[#f7e9a1] border-[#4f3119] text-[#4f3119]'
                : 'bg-[#f7e9a1] border-[#cf391f] text-[#cf391f]'
            }`}>
              <span className="text-xl shrink-0">{alerta.tipo === 'sucesso' ? '🐝' : '🐓'}</span>
              <span className="leading-snug">{alerta.mensagem}</span>
            </div>
          </div>
        )}
    </>
  );
};