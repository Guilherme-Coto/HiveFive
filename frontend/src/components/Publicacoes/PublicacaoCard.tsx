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
  likedByMe?: boolean;
  savedByMe?: boolean;
  utilizador?: {
    id: number;
    nome?: string;
    username?: string;
    email?: string;
    avatar?: string;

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
    avatar?: string;
  };
}

interface Props {
  publicacao: Publicacao;
  onChanged?: () => void;
  nomeDonoPerfil?: string;
}

interface Alerta {
  mensagem: string;
  tipo: 'sucesso' | 'erro';
}

interface PopupState {
  visivel: boolean;
  tipo: 'publicacao' | 'comentario' | null;
  id: number | null;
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
  const [liked, setLiked] = useState(publicacao.likedByMe ?? false);
  const [saved, setSaved] = useState(publicacao.savedByMe ?? false);

  const [mostrarComentario, setMostrarComentario] = useState(false);
  const [mostrarComentarios, setMostrarComentarios] = useState(false);
  const [comentario, setComentario] = useState("");
  const [comentarios, setComentarios] = useState<Comentario[]>([]);

  const [modoEditarPublicacao, setModoEditarPublicacao] = useState(false);
  const [mensagemEditada, setMensagemEditada] = useState(publicacao.mensagem);
  const [tipoEditado, setTipoEditado] = useState<"publico" | "anonimo">(
    publicacao.tipo === "anonimo" ? "anonimo" : "publico"
  );

  const [alerta, setAlerta] = useState<Alerta | null>(null);
  const [popup, setPopup] = useState<PopupState>({ visivel: false, tipo: null, id: null });

  const mostrarAlerta = (mensagem: string, tipo: 'sucesso' | 'erro') => {
    setAlerta({ mensagem, tipo });
    setTimeout(() => {
      setAlerta({ mensagem: '', tipo: null });
    }, 3000);
  };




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

  const getAvatarUrl = (avatar?: string) => {
    if (!avatar) return "";

    if (avatar.startsWith("http")) return avatar;
    if (avatar.startsWith("/uploads")) return `http://localhost:3000${avatar}`;

    return `http://localhost:3000/${avatar}`;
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
      mostrarAlerta(error.response?.data?.error || "Erro ao carregar comentários", "erro")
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
      mostrarAlerta("Tens de fazer login", "erro");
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
      mostrarAlerta(error.response?.data?.error || "Erro ao processar like", "erro");
    } finally {
      setLoadingLike(false);
    }
  };

  const salvar = async () => {
    if (!id || !token) {
      mostrarAlerta("Tens de fazer login", "erro")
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
    } catch (error: any) {
      mostrarAlerta(error.response?.data?.error || "Erro ao guardar publicação", "erro");
    } finally {
      setLoadingSalvar(false);
    }
  };

  const criarComentario = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!id || !token) {
      mostrarAlerta("Tens de fazer login", "erro")
      return;
    }

    if (!utilizadorAtualId) {
      mostrarAlerta("Utilizador inválido", "erro")
      return;
    }

    if (!comentario.trim()) {
      mostrarAlerta("Escreve um comentario", "erro")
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
      mostrarAlerta(error.response?.data?.error || "Erro ao criar comentário", "erro");
    } finally {
      setLoadingComentario(false);
    }
  };

  const apagarPublicacao = async () => {
      if (!id || !token) {
        mostrarAlerta("Tens de fazer login", "erro");
        return;
      }

      try {
        await axios.delete(`http://localhost:3000/publicacao/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        mostrarAlerta("Publicação apagada com sucesso! 🐝", "sucesso");
        onChanged?.();
      } catch (error: any) {
        mostrarAlerta(error.response?.data?.error || "Erro ao apagar publicação", "erro");
      }
    };

  const guardarEdicaoPublicacao = async () => {
    if (!id || !token) {
      mostrarAlerta("Tens de fazer login", "erro");
      return;
    }

    if (!mensagemEditada.trim()) {
        mostrarAlerta("A mensagem não pode estar vazia.", "erro");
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
      mostrarAlerta(error.response?.data?.error || "Erro ao editar publicação", "erro");
    }
};

  const apagarComentario = async (comentarioId: number) => {
    if (!token) {
      mostrarAlerta("Tens de fazer login", "erro");
      return;
    }


    try {
      await axios.delete(`http://localhost:3000/comentario/${comentarioId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
       mostrarAlerta("Comentário apagado com sucesso! 🐝", "sucesso");

      setComentarios((atuais) => atuais.filter((c) => c.id !== comentarioId));
    } catch (error: any) {
        mostrarAlerta(error.response?.data?.error || "Erro ao apagar comentário", "erro");
    }
  };

  const confirmarExclusao = async () => {
      if (popup.tipo === 'publicacao' && popup.id) {
        await apagarPublicacao();
      } else if (popup.tipo === 'comentario' && popup.id) {
        await apagarComentario(popup.id);
      }
      setPopup({ visivel: false, tipo: null, id: null });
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
      mostrarAlerta("Tens de fazer login", "erro");
      return;
    }

    if (!comentarioEditado.trim()) {
        mostrarAlerta("O comentário não pode estar vazio.", "erro");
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
        mostrarAlerta(error.response?.data?.error || "Erro ao editar comentário", "erro");
    }
  };

  const souAutorPublicacao = utilizadorAtualId === publicacao.utilizadorId;

  return (
    <div className="rounded-2xl border-2 p-5 bg-[#FAEAA0] border-[#3B1F0E] shadow-[4px_4px_0px_#3B1F0E]">
      <div className="mb-3 flex items-center gap-2">
        <div className="w-10 h-10 rounded-full bg-[#3B1F0E] text-[#FAEAA0] flex items-center justify-center font-bold overflow-hidden border-2 border-[#3B1F0E]">
          {publicacao.tipo !== "anonimo" && publicacao.utilizador?.avatar ? (
            <img
              src={getAvatarUrl(publicacao.utilizador.avatar)}
              alt={nome}
              className="w-full h-full object-cover rounded-full"
            />
          ) : (
            <span>{publicacao.tipo === "anonimo" ? "?" : primeiraLetra}</span>
          )}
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
              onClick={() => setPopup({ visivel: true, tipo: 'publicacao', id: id || 0 })}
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

                const souAutorComentario =
                  utilizadorAtualId === c.utilizadorId;

                return (
                  <div
                    key={c.id}
                    className="rounded-xl border border-[#3B1F0E] bg-[#FAEAA0] p-3"
                  >
                    <div className="flex items-start gap-3">
                      
                      <div className="w-9 h-9 rounded-full bg-[#3B1F0E] text-[#FAEAA0] flex items-center justify-center font-bold overflow-hidden border-2 border-[#3B1F0E] shrink-0">
                        {c.utilizador?.avatar ? (
                          <img
                            src={getAvatarUrl(c.utilizador.avatar)}
                            alt={nomeComentario}
                            className="w-full h-full object-cover rounded-full"
                          />
                        ) : (
                          <span>
                            {nomeComentario.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div className="flex-1">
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
                            <p className="text-[#3B1F0E] mt-1">
                              {c.comentario}
                            </p>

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
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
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
        {popup.visivel && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
            <div className="bg-[#f7e9a1] border-4 border-[#4f3119] p-0 rounded-[24px] max-w-sm w-full mx-4 overflow-hidden shadow-2xl">
              <div className="bg-[#f8bc45] border-b-4 border-[#4f3119] py-3 text-center">
                <h3 className="font-bold text-lg text-[#4f3119] uppercase">Tens a certeza?</h3>
              </div>
              <div className="p-6 text-center">
                <p className="text-lg font-bold text-[#3B1F0E]">
                  {popup.tipo === 'publicacao'
                    ? "Desejas apagar esta publicação?"
                    : "Desejas apagar este comentário?"}
                </p>
              </div>
              <div className="p-4 flex justify-center gap-4">
                <button
                  onClick={() => setPopup({ visivel: false, tipo: null, id: null })}
                  className="px-6 py-2.5 font-bold texto text-[#4f3119] bg-[#f7e9a1] border-4 border-[#4f3119] rounded-full hover:bg-[#4f3119] hover:text-[#f7e9a1]"
                >
                  CANCELAR
                </button>
                <button
                  onClick={confirmarExclusao}
                  className="px-6 py-2.5 font-bold text-[#f7e9a1] bg-[#cf391f] border-4 border-[#cf391f] rounded-full hover:bg-[#a62d18]"
                >
                  APAGAR
                </button>
              </div>
            </div>
          </div>
        )}
    </div>
  );
};