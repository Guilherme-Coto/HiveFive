import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { PublicacaoCard, type Publicacao, } from "./PublicacaoCard";

interface Props {
  comunidadeId?: number;
  subComunidadeId?: number;
  utilizadorId?: number;
  salvos?: boolean;
  refreshKey?: number;
  nomeDonoPerfil?: string;
}

export const PublicacaoList = ({
  comunidadeId,
  subComunidadeId,
  utilizadorId,
  salvos,
  refreshKey,
  nomeDonoPerfil
}: Props) => {
  const [publicacoes, setPublicacoes] = useState<Publicacao[]>([]);
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem("authToken") || localStorage.getItem("token");
  const carregar = useCallback(async () => {
    setLoading(true);

    try {
      let response;


        if (salvos) {
        response = await axios.get(`http://localhost:3000/salvos`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (Array.isArray(response.data)) {
          const postsComAutoresReais = await Promise.all(
            response.data.map(async (item: any) => {
              const pubId = item.publicacaoId || item.publicacao?.id;

              if (pubId) {
                try {
                  const pubCompletaRes = await axios.get(`http://localhost:3000/publicacao/${pubId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                  });

                  return pubCompletaRes.data;
                } catch (err) {
                  console.error(`Erro ao buscar detalhes da publicação #${pubId}:`, err);
                }
              }
             return item.publicacao ? { ...item.publicacao, id: pubId } : { ...item, id: pubId };
            })
          );

          setPublicacoes(postsComAutoresReais);
        }
        return;
      }

      if (utilizadorId) {
        response = await axios.get(`http://localhost:3000/utilizador/${utilizadorId}/publicacao`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setPublicacoes(response.data);
        return;
      }

      if (comunidadeId) {
        response = await axios.get(`http://localhost:3000/publicacao/comunidade/${comunidadeId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setPublicacoes(response.data);

        return;
      }

      if (subComunidadeId) {
        response = await axios.get(`http://localhost:3000/publicacao/subcomunidade/${subComunidadeId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setPublicacoes(response.data);
        return;
      }

      response = await axios.get("http://localhost:3000/publicacao/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setPublicacoes(response.data);
    } catch (error) {
      console.error(error);
      setPublicacoes([]);
    } finally {
      setLoading(false);
    }
  }, [
    comunidadeId,
    subComunidadeId,
    utilizadorId,
    salvos,
    token,
  ]);

  useEffect(() => {
    carregar();
  }, [carregar, refreshKey]);

  if (loading) {
    return <p>A carregar publicações...</p>;
  }

  if (publicacoes.length === 0) {
    return (
      <div className="rounded-2xl p-6 flex flex-col items-center justify-center gap-3 min-h-[200px] bg-[#FAEAA0]/60 border-4 border-dashed border-[#4f3119]/40 texto">
        <span className="text-4xl">{salvos ? "🐓" : "🐝"}</span>
        <p className="text-sm font-black text-center text-[#4f3119] uppercase tracking-wide">
          {salvos
            ? "Ainda não guardaste nenhuma publicação!"
            : "Ainda não há publicações aqui."}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {publicacoes.map((p) => (
        <PublicacaoCard
          key={p.id ?? p.publicacaoId}
          publicacao={p}
          onChanged={carregar}
          nomeDonoPerfil={nomeDonoPerfil}
        />
      ))}
    </div>
  );
};