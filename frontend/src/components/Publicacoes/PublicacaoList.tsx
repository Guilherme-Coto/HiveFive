import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { PublicacaoCard, type Publicacao } from "./PublicacaoCard";

interface Props {
  comunidadeId?: number;
  subComunidadeId?: number;
  utilizadorId?: number;
  salvos?: boolean;
  refreshKey?: number;
}

export const PublicacaoList = ({ comunidadeId, subComunidadeId, utilizadorId, salvos, refreshKey }: Props) => {
  const [publicacoes, setPublicacoes] = useState<Publicacao[]>([]);
  const [loading, setLoading] = useState(false);

  const carregar = useCallback(async () => {
    setLoading(true);
    try {
      let response;

      if (salvos && utilizadorId) {
        response = await api.get(`/salvos/utilizador/${utilizadorId}`);
        setPublicacoes(response.data.map((s: any) => s.publicacao));
        return;
      }

      if (utilizadorId) {
        response = await api.get(`/utilizador/${utilizadorId}/publicacoes`);
        setPublicacoes(response.data);
        return;
      }

      if (comunidadeId) {
        response = await api.get(`/publicacao/comunidade/${comunidadeId}`);
        setPublicacoes(response.data);
        return;
      }

      if (subComunidadeId) {
        response = await api.get(`/publicacao/subcomunidade/${subComunidadeId}`);
        setPublicacoes(response.data);
        return;
      }

      response = await api.get("/publicacao/");
      setPublicacoes(response.data);
    } catch (error) {
      console.error("Erro ao carregar publicações:", error);
      setPublicacoes([]);
    } finally {
      setLoading(false);
    }
  }, [comunidadeId, subComunidadeId, utilizadorId, salvos]);

  useEffect(() => {
    carregar();
  }, [carregar, refreshKey]);

  if (loading) {
    return <p className="text-center font-bold text-[#3B1F0E]">A carregar publicações...</p>;
  }

  if (publicacoes.length === 0) {
    return (
      <div className="rounded-2xl border-2 p-6 flex flex-col items-center justify-center gap-3 min-h-[250px] bg-[#FAEAA0]/60 border-[#3B1F0E]/40">
        <span className="text-4xl">🐝</span>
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
        />
      ))}
    </div>
  );
};