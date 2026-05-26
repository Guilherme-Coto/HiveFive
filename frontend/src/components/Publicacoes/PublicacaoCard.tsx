import { useState, useEffect } from "react";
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

interface Comentario {
  id: number;
  comentario: string;
  publicacaoId?: number;
  utilizadorId: number;
  utilizador?: {
    id: number;
    nome?: string;
    username?: string;
  };
}

interface Props {
  publicacao: Publicacao;
  onChanged?: () => void;
  nomeDonoPerfil?: string;
}

export const PublicacaoCard = ({
  publicacao,
  onChanged,
  nomeDonoPerfil,
}: Props) => {
  const id = publicacao.id ?? publicacao.publicacaoId;

  const nome =
    publicacao.utilizador?.nome ||
    publicacao.utilizador?.username ||
    nomeDonoPerfil ||
    "Utilizador";

  const primeiraLetra = nome.charAt(0).toUpperCase();

  const [loadingLike, setLoadingLike] = useState(false);
  const [loadingSalvar, setLoadingSalvar] = useState(false);
  const [loadingComentario, setLoadingComentario] = useState(false);
  const [loadingComentarios, setLoadingComentarios] = useState(false);

  const [totalLikes, setTotalLikes] = useState(publicacao.total_likes ?? 0);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);

  const [mostrarComentario, setMostrarComentario] = useState(false);
  const [mostrarComentarios, setMostrarComentarios] = useState(false);
  const [comentario, setComentario] = useState("");
  const [comentarios, setComentarios] = useState<Comentario[]>([]);

  const [modoEditarPublicacao, setModoEditarPublicacao] = useState(false);
  const [mensagemEditada, setMensagemEditada] = useState(publicacao.mensagem);
  const [tipoEditado, setTipoEditado] = useState<"publico" | "anonimo">(
    publicacao.tipo === "anonimo" ? "anonimo" : "publico"
  );

  const [comentarioEditandoId, setComentarioEditandoId] =
    useState<number | null>(null);
  const [comentarioEditado, setComentarioEditado] = useState("");

  const [novaImagem, setNovaImagem] = useState<File | null>(null);
  
  const token =
    localStorage.getItem("authToken") || localStorage.getItem("token");

  const getUserIdFromToken = () => {
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));

      return (
        payload.id ||
        payload.userId ||
        payload.utilizadorId ||
        payload.id_utilizador ||
        null
      );
    } catch {
      return null;
    }
  };

  useEffect(() => {
    const verificarEstadoSalvo = async () => {
      if (!id || !token) return;
      try {
        const response = await axios.get(`http://localhost:3000/salvos`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        const estaSalvo = response.data.some((s: any) => {
          const pId = s.publicacaoId || s.publicacao?.id || s.publicacao?.publicacaoId;
          return pId === id;
        });

        setSaved(estaSalvo);
      } catch (error) {
        console.error("Erro ao verificar se a publicação estava salva:", error);
      }
    };

    verificarEstadoSalvo();
  }, [id, token]);

  const utilizadorAtualId = getUserIdFromToken();

  const getImageUrl = (midia?: string) => {
    if (!midia) return "";

    if (midia.startsWith("http")) return midia;
    if (midia.startsWith("/uploads")) return `http://localhost:3000${midia}`;
    if (midia.startsWith("uploads")) return `http://localhost:3000/${midia}`;

    return `http://localhost:3000/${midia}`;
  };

  const carregarComentarios = async () => {
    if (!id || !token) return;

    setLoadingComentarios(true);

    try {
      const response = await axios.get(
        `http://localhost:3000/publicacao/${id}/comentario`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setComentarios(response.data);
      setMostrarComentarios(true);
    } catch (error: any) {
      alert(error.response?.data?.error || "Erro ao carregar comentários");
    } finally {
      setLoadingComentarios(false);
    }
  };

  const toggleComentarios = async () => {
    if (mostrarComentarios) {
      setMostrarComentarios(false);
      return;
    }

    await carregarComentarios();
  };

  const like = async () => {
    if (!id || !token) {
      alert("Tens de fazer login.");
      return;
    }

    setLoadingLike(true);

    try {
      const response = await axios.post(
        `http://localhost:3000/like/${id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const novoEstado = response.data.liked === true;

      setLiked(novoEstado);

      setTotalLikes((atual) =>
        novoEstado ? atual + 1 : Math.max(0, atual - 1)
      );
    } catch (error: any) {
      alert(error.response?.data?.error || "Erro ao processar like");
    } finally {
      setLoadingLike(false);
    }
  };

  const salvar = async () => {
    if (!id || !token) {
      alert("Tens de fazer login.");
      return;
    }

    setLoadingSalvar(true);

    try {
      const response = await axios.post(
        `http://localhost:3000/salvos/${id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSaved(response.data.saved === true);
      onChanged?.();
    } catch (error: any) {
      alert(error.response?.data?.error || "Erro ao guardar publicação");
    } finally {
      setLoadingSalvar(false);
    }
  };

  const criarComentario = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!id || !token) {
      alert("Tens de fazer login.");
      return;
    }

    if (!utilizadorAtualId) {
      alert("Utilizador inválido.");
      return;
    }

    if (!comentario.trim()) {
      alert("Escreve um comentário.");
      return;
    }

    setLoadingComentario(true);

    try {
      await axios.post(
        "http://localhost:3000/comentario/",
        {
          comentario,
          publicacaoId: id,
          utilizadorId: utilizadorAtualId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      setComentario("");
      setMostrarComentario(false);

      await carregarComentarios();
    } catch (error: any) {
      alert(error.response?.data?.error || "Erro ao criar comentário");
    } finally {
      setLoadingComentario(false);
    }
  };

  const apagarPublicacao = async () => {
    if (!id || !token) {
      alert("Tens de fazer login.");
      return;
    }

    if (!confirm("Tens a certeza que queres apagar esta publicação?")) {
      return;
    }

    try {
      await axios.delete(`http://localhost:3000/publicacao/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      onChanged?.();
    } catch (error: any) {
      alert(error.response?.data?.error || "Erro ao apagar publicação");
    }
  };

  const guardarEdicaoPublicacao = async () => {
    if (!id || !token) {
      alert("Tens de fazer login.");
      return;
    }

    if (!mensagemEditada.trim()) {
      alert("A mensagem não pode estar vazia.");
      return;
    }

    const formData = new FormData();

    formData.append("mensagem", mensagemEditada);
    formData.append("tipo", tipoEditado);
    formData.append("utilizadorId", String(publicacao.utilizadorId));

    if (publicacao.comunidadeId) {
      formData.append("comunidadeId", String(publicacao.comunidadeId));
    }

    if (publicacao.subComunidadeId) {
      formData.append("subComunidadeId", String(publicacao.subComunidadeId));
    }

    if (novaImagem) {
      formData.append("midia", novaImagem);
    } else if (publicacao.midia) {
      formData.append("midia", publicacao.midia);
    }

    try {
      const response = await axios.put(
        `http://localhost:3000/publicacao/${id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const publicacaoAtualizada = response.data.data;

      publicacao.mensagem = publicacaoAtualizada.mensagem;
      publicacao.tipo = publicacaoAtualizada.tipo;
      publicacao.midia = publicacaoAtualizada.midia;

      setMensagemEditada(publicacaoAtualizada.mensagem);
      setTipoEditado(publicacaoAtualizada.tipo === "anonimo" ? "anonimo" : "publico");
      setNovaImagem(null);
      setModoEditarPublicacao(false);

      onChanged?.();
    } catch (error: any) {
      console.log("ERRO EDITAR PUBLICAÇÃO:", error.response?.data);
      alert(error.response?.data?.error || "Erro ao editar publicação");
    }
};

  const apagarComentario = async (comentarioId: number) => {
    if (!token) {
      alert("Tens de fazer login.");
      return;
    }

    if (!confirm("Tens a certeza que queres apagar este comentário?")) {
      return;
    }

    try {
      await axios.delete(`http://localhost:3000/comentario/${comentarioId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setComentarios((atuais) => atuais.filter((c) => c.id !== comentarioId));
    } catch (error: any) {
      alert(error.response?.data?.error || "Erro ao apagar comentário");
    }
  };

  const iniciarEdicaoComentario = (c: Comentario) => {
    setComentarioEditandoId(c.id);
    setComentarioEditado(c.comentario);
  };

  const cancelarEdicaoComentario = () => {
    setComentarioEditandoId(null);
    setComentarioEditado("");
  };

  const guardarEdicaoComentario = async (c: Comentario) => {
    if (!token) {
      alert("Tens de fazer login.");
      return;
    }

    if (!comentarioEditado.trim()) {
      alert("O comentário não pode estar vazio.");
      return;
    }

    try {
      await axios.put(
        `http://localhost:3000/comentario/${c.id}`,
        {
          comentario: comentarioEditado,
          publicacaoId: c.publicacaoId ?? id,
          utilizadorId: c.utilizadorId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      setComentarios((atuais) =>
        atuais.map((comentarioAtual) =>
          comentarioAtual.id === c.id
            ? { ...comentarioAtual, comentario: comentarioEditado }
            : comentarioAtual
        )
      );

      cancelarEdicaoComentario();
    } catch (error: any) {
      alert(error.response?.data?.error || "Erro ao editar comentário");
    }
  };

  const souAutorPublicacao = utilizadorAtualId === publicacao.utilizadorId;

  return (
    <div className="rounded-2xl border-2 p-5 bg-[#FAEAA0] border-[#3B1F0E] shadow-[4px_4px_0px_#3B1F0E]">
      <div className="mb-3 flex items-center gap-2">
        <div className="w-9 h-9 rounded-full bg-[#3B1F0E] text-[#FAEAA0] flex items-center justify-center font-bold">
          {publicacao.tipo === "anonimo" ? "?" : primeiraLetra}
        </div>

        <div>
          <p className="font-bold text-[#3B1F0E]">
            {publicacao.tipo === "anonimo" ? "Anónimo" : nome}
          </p>
        </div>
      </div>

      {modoEditarPublicacao ? (
        <div className="flex flex-col gap-3">
          
          <textarea
            value={mensagemEditada}
            onChange={(e) => setMensagemEditada(e.target.value)}
            className="rounded-xl border-2 border-[#3B1F0E] p-3 bg-white/70 outline-none min-h-24"
          />

          <select
            value={tipoEditado}
            onChange={(e) =>
              setTipoEditado(e.target.value as "publico" | "anonimo")
            }
            className="rounded-xl border-2 border-[#3B1F0E] p-3 bg-white/70 outline-none"
          >
            <option value="publico">Público</option>
            <option value="anonimo">Anónimo</option>
          </select>

          <input
            type="file"
            accept="image/*"
            onChange={(e) => setNovaImagem(e.target.files?.[0] || null)}
            className="rounded-xl border-2 border-[#3B1F0E] p-3 bg-white/70 outline-none"
          />

          {novaImagem && (
            <p className="text-sm font-semibold text-[#3B1F0E]">
              Nova imagem: {novaImagem.name}
            </p>
          )}

          {publicacao.midia && !novaImagem && (
            <div className="mt-2">
              <p className="text-sm font-semibold text-[#3B1F0E] mb-2">
                Imagem atual:
              </p>

              <img
                src={getImageUrl(publicacao.midia)}
                alt="Imagem atual"
                className="max-w-full max-h-[300px] object-contain rounded-xl border-2 border-[#3B1F0E] bg-white"
              />
            </div>
          )}

          {novaImagem && (
            <div className="mt-2">
              <p className="text-sm font-semibold text-[#3B1F0E] mb-2">
                Pré-visualização:
              </p>

              <img
                src={URL.createObjectURL(novaImagem)}
                alt="Preview"
                className="max-w-full max-h-[300px] object-contain rounded-xl border-2 border-[#3B1F0E] bg-white"
              />
            </div>
          )}

          <div className="flex gap-2">
            <button
              onClick={guardarEdicaoPublicacao}
              className="rounded-full px-4 py-2 border-2 border-[#3B1F0E] bg-[#3B1F0E] text-[#FAEAA0] font-bold"
            >
              Guardar alterações
            </button>

            <button
              onClick={() => {
                setMensagemEditada(publicacao.mensagem);
                setTipoEditado(
                  publicacao.tipo === "anonimo"
                    ? "anonimo"
                    : "publico"
                );

                setNovaImagem(null);
                setModoEditarPublicacao(false);
              }}
              className="rounded-full px-4 py-2 border-2 border-[#3B1F0E] bg-[#FAEAA0] text-[#3B1F0E] font-bold"
            >
              Cancelar
            </button>
          </div>
        </div>
) : (
        <p className="text-[#3B1F0E] font-semibold whitespace-pre-wrap">
          {publicacao.mensagem}
        </p>
      )}

      {publicacao.midia && (
        <div className="mt-4">
          <img
            src={getImageUrl(publicacao.midia)}
            alt="Imagem da publicação"
            className="max-w-full max-h-[500px] object-contain rounded-xl border-2 border-[#3B1F0E] bg-white"
          />
        </div>
      )}

      <div className="flex flex-wrap gap-3 mt-4">
        <button
          onClick={like}
          disabled={loadingLike}
          className={`rounded-full px-4 py-2 border-2 border-[#3B1F0E] font-bold ${
            liked
              ? "bg-[#3B1F0E] text-[#FAEAA0]"
              : "bg-[#FAEAA0] text-[#3B1F0E]"
          }`}
        >
          👍 {totalLikes}
        </button>

        <button
          onClick={salvar}
          disabled={loadingSalvar}
          className={`rounded-full px-4 py-2 border-2 border-[#3B1F0E] font-bold ${
            saved
              ? "bg-[#3B1F0E] text-[#FAEAA0]"
              : "bg-[#FAEAA0] text-[#3B1F0E]"
          }`}
        >
          🔖 {saved ? "Guardado" : "Guardar"}
        </button>

        <button
          onClick={() => setMostrarComentario(!mostrarComentario)}
          className="rounded-full px-4 py-2 border-2 border-[#3B1F0E] bg-[#FAEAA0] text-[#3B1F0E] font-bold"
        >
          💬 Comentar
        </button>

        <button
          onClick={toggleComentarios}
          disabled={loadingComentarios}
          className="rounded-full px-4 py-2 border-2 border-[#3B1F0E] bg-[#FAEAA0] text-[#3B1F0E] font-bold"
        >
          {loadingComentarios
            ? "A carregar..."
            : mostrarComentarios
              ? "Ocultar comentários"
              : "Ver comentários"}
        </button>

        {souAutorPublicacao && (
          <>
            <button
              onClick={() => setModoEditarPublicacao(true)}
              className="rounded-full px-4 py-2 border-2 border-blue-700 bg-blue-600 text-white font-bold"
            >
              ✏️ Editar
            </button>

            <button
              onClick={apagarPublicacao}
              className="rounded-full px-4 py-2 border-2 border-red-700 bg-red-600 text-white font-bold"
            >
              🗑️ Apagar
            </button>
          </>
        )}
      </div>

      {mostrarComentario && (
        <form onSubmit={criarComentario} className="mt-4 flex flex-col gap-3">
          <textarea
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
            placeholder="Escreve um comentário..."
            className="rounded-xl border-2 border-[#3B1F0E] p-3 bg-white/70 outline-none min-h-20"
            required
          />

          <button
            disabled={loadingComentario}
            className="rounded-full px-4 py-2 border-2 border-[#3B1F0E] bg-[#3B1F0E] text-[#FAEAA0] font-bold w-fit"
          >
            {loadingComentario ? "A comentar..." : "Publicar comentário"}
          </button>
        </form>
      )}

      {mostrarComentarios && (
        <div className="mt-4 rounded-xl border-2 border-[#3B1F0E] bg-white/60 p-4">
          <p className="font-bold text-[#3B1F0E] mb-3">Comentários</p>

          {comentarios.length === 0 ? (
            <p className="text-sm text-[#3B1F0E]">
              Ainda não há comentários.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {comentarios.map((c) => {
                const nomeComentario =
                  c.utilizador?.nome ||
                  c.utilizador?.username ||
                  `Utilizador ${c.utilizadorId}`;

                const souAutorComentario = utilizadorAtualId === c.utilizadorId;

                return (
                  <div
                    key={c.id}
                    className="rounded-xl border border-[#3B1F0E] bg-[#FAEAA0] p-3"
                  >
                    <p className="font-bold text-[#3B1F0E]">
                      {nomeComentario}
                    </p>

                    {comentarioEditandoId === c.id ? (
                      <div className="flex flex-col gap-2 mt-2">
                        <textarea
                          value={comentarioEditado}
                          onChange={(e) =>
                            setComentarioEditado(e.target.value)
                          }
                          className="rounded-xl border-2 border-[#3B1F0E] p-2 bg-white/70 outline-none min-h-16"
                        />

                        <div className="flex gap-2">
                          <button
                            onClick={() => guardarEdicaoComentario(c)}
                            className="rounded-full px-3 py-1 border-2 border-[#3B1F0E] bg-[#3B1F0E] text-[#FAEAA0] font-bold text-sm"
                          >
                            Guardar
                          </button>

                          <button
                            onClick={cancelarEdicaoComentario}
                            className="rounded-full px-3 py-1 border-2 border-[#3B1F0E] bg-[#FAEAA0] text-[#3B1F0E] font-bold text-sm"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="text-[#3B1F0E]">{c.comentario}</p>

                        {souAutorComentario && (
                          <div className="flex gap-3 mt-2">
                            <button
                              onClick={() => iniciarEdicaoComentario(c)}
                              className="text-sm font-bold text-blue-700"
                            >
                              Editar comentário
                            </button>

                            <button
                              onClick={() => apagarComentario(c.id)}
                              className="text-sm font-bold text-red-700"
                            >
                              Apagar comentário
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};