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

      if (salvos && utilizadorId) {
        response = await axios.get(`http://localhost:3000/salvos/utilizador/${utilizadorId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setPublicacoes(
          response.data.map((s: any) => s.publicacao)
        );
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
      <div className="rounded-2xl p-6 flex flex-col items-center justify-center gap-3 min-h-[250px] bg-[#FAEAA0]/60  texto">
        <span className="text-4xl"></span>

        <p className="text-sm font-semibold text-center text-[#5C3A1E]">
          Ainda não há publicações aqui.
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