import { type Request, type Response } from 'express';
import * as produto_service from '../services/produto_service.js';
import * as publicacao_service from '../services/publicacao_service.js';
import * as membro_service from '../services/membro_service.js';
import { searchProducts, getProductSuggestions } from '../services/api/open_products_service.js';
import {  
    produtoCreateExternoSchema, 
    produtoUpdateSchema, 
    produtoIdSchema 
} from '../schemas/produto_schema.js';

// GET /produto
export const getAllProdutosController = async (req: Request, res: Response) => {
    if (!req.user) {
            return res.status(401).json({
                error: "Utilizador não autenticado."
            });
        }
    const produtos = await produto_service.findAllProdutos();
    res.json(produtos);
};

// GET /produto/sugestoes?q=tele
export const getProdutoSugestoesController = async (req: Request, res: Response) => {
    const prefix = req.query.q as string;

    if (!prefix || prefix.trim().length < 2) {
        return res.status(400).json({ 
            error: "Parâmetro 'q' é obrigatório e deve ter pelo menos 2 caracteres" 
        });
    }

    try {
        const sugestoes = await getProductSuggestions(prefix);
        res.json({ sugestoes });
    } catch (error) {
        console.error("Erro ao obter sugestões:", error);
        res.status(500).json({ error: "Erro ao obter sugestões" });
    }
};

// GET /produto/:id (agora número)
export const getProdutoByIdController = async (req: Request, res: Response) => {
    const result = produtoIdSchema.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }
    if (!req.user) {
            return res.status(401).json({
                error: "Utilizador não autenticado."
            });
        }
    
    const publicacao = await publicacao_service.findPublicacaoById(Number(result.data.id));
    
    if (!publicacao) {
        return res.status(404).json({
            error: "Publicação não encontrada."
        });
    }

    let eMembro = null;

    if (publicacao.comunidadeId) {
        eMembro = await membro_service.findMembroCom(
            req.user.id,
            Number(publicacao.comunidadeId)
        );
    }

    if (!eMembro && publicacao.subComunidadeId) {
        eMembro = await membro_service.findMembroSub(
            req.user.id,
            Number(publicacao.subComunidadeId)
        );
    }

    if (!eMembro) {
        return res.status(403).json({
            error: "Acesso negado. Não pertence à comunidade da publicação."
        });
    }
    const id = parseInt(result.data.id);
    const produto = await produto_service.findProdutoById(id);
    if (!produto) return res.status(404).json({ error: "Produto não encontrado" });
    res.json(produto);
};

// POST /produto - Cria produto apenas com API externa
export const createProdutoController = async (req: Request, res: Response) => {
    const result = produtoCreateExternoSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }

    if (!req.user) {
            return res.status(401).json({
                error: "Utilizador não autenticado."
            });
        }
    
    const publicacao = await publicacao_service.findPublicacaoById(Number(req.body.publicacaoId));
    
    if (!publicacao) {
        return res.status(404).json({
            error: "Publicação não encontrada."
        });
    }

    if (req.user.id !== publicacao.utilizadorId){
        return res.status(403).json({
                error: "Não podes associar produtos a publicações que não são tuas"
            });
    }

    let eMembro = null;

    if (publicacao.comunidadeId) {
        eMembro = await membro_service.findMembroCom(
            req.user.id,
            Number(publicacao.comunidadeId)
        );
    }

    if (!eMembro && publicacao.subComunidadeId) {
        eMembro = await membro_service.findMembroSub(
            req.user.id,
            Number(publicacao.subComunidadeId)
        );
    }

    if (!eMembro) {
        return res.status(403).json({
            error: "Acesso negado. Não pertence à comunidade da publicação."
        });
    }

        const { nome, preco, loja, publicacaoId } = result.data;
    try {
        const produtosAPI = await searchProducts(nome);
        
        let dadosProduto;
        
        if (produtosAPI.length > 0) {
            const api = produtosAPI[0];
            dadosProduto = {
                nome: api.nome,
                codigo_barras: api.codigo_barras,
                marca: api.marca,
                categorias: api.categorias,
                imagem_url: api.imagem_url,
                preco: preco ?? null,
                loja: loja ?? null
            };
        } else {
            dadosProduto = {
                nome: nome,
                codigo_barras: null,
                marca: null,
                categorias: null,
                imagem_url: null,
                preco: preco ?? null,
                loja: loja ?? null
            };
        }

        // utilizador_id já não é usado na criação (opcional)
        const novoProduto = await produto_service.createProdutoComDadosExternos(dadosProduto, publicacaoId);
        
        res.status(201).json(novoProduto);
    } catch (error: any) {
        if (error.message === "Produto já existe") {
            return res.status(409).json({ error: "Produto já existe", message: `O produto '${nome}' já foi adicionado` });
        }
        console.error("Erro ao criar produto:", error);
        res.status(400).json({ error: "Erro ao criar produto" });
    }
};

// PUT /produto/:id
export const updateProdutoController = async (req: Request, res: Response) => {
    const resultID = produtoIdSchema.safeParse(req.params);
    if (!resultID.success) {
        return res.status(400).json({ errors: resultID.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }
    
    const resultBody = produtoUpdateSchema.safeParse(req.body);
    if (!resultBody.success) {
        return res.status(400).json({ errors: resultBody.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }

    if (!req.user) {
            return res.status(401).json({
                error: "Utilizador não autenticado."
            });
        }
    
    const produto = await produto_service.findProdutoById(Number(resultID.data.id));
    console.log(produto)
    const publicacao = await publicacao_service.findPublicacaoById(Number(produto.publicacaoId))
    
    if (!publicacao) {
        return res.status(404).json({
            error: "Publicação não encontrada."
        });
    }

    if (req.user.id !== publicacao.utilizadorId) {
            return res.status(403).json({
                error: "Apenas pode atulizar os produtos associados às suas próprias publicações."
            });
        }

    let eMembro = null;

    if (publicacao.comunidadeId) {
        eMembro = await membro_service.findMembroCom(
            req.user.id,
            Number(publicacao.comunidadeId)
        );
    }

    if (!eMembro && publicacao.subComunidadeId) {
        eMembro = await membro_service.findMembroSub(
            req.user.id,
            Number(publicacao.subComunidadeId)
        );
    }

    if (!eMembro) {
        return res.status(403).json({
            error: "Acesso negado. Não pertence à comunidade da publicação."
        });
    }
    
    try {
        const id = parseInt(resultID.data.id);
        const updated = await produto_service.updateProduto(id, resultBody.data);
        if (!updated) return res.status(404).json({ error: "Produto não encontrado" });
        res.json(updated);
    } catch (error) {
        res.status(400).json({ error: "Erro ao atualizar" });
    }
};

// DELETE /produto/:id
export const deleteProdutoController = async (req: Request, res: Response) => {
    const result = produtoIdSchema.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }
    
    if (!req.user) {
            return res.status(401).json({
                error: "Utilizador não autenticado."
            });
        }
    
    const produto = await produto_service.findProdutoById(Number(result.data.id));

    const publicacao = await publicacao_service.findPublicacaoById(Number(produto.publicacaoId))
    
    if (!publicacao) {
        return res.status(404).json({
            error: "Publicação não encontrada."
        });
    }

    if (req.user.id !== publicacao.utilizadorId) {
            return res.status(403).json({
                error: "Apenas pode eliminar os produtos associados às suas próprias publicações."
            });
        }


    let eMembro = null;

    if (publicacao.comunidadeId) {
        eMembro = await membro_service.findMembroCom(
            req.user.id,
            Number(publicacao.comunidadeId)
        );
    }

    if (!eMembro && publicacao.subComunidadeId) {
        eMembro = await membro_service.findMembroSub(
            req.user.id,
            Number(publicacao.subComunidadeId)
        );
    }

    if (!eMembro) {
        return res.status(403).json({
            error: "Acesso negado. Não pertence à comunidade da publicação."
        });
    }
    
    try {
        const id = parseInt(result.data.id);
        await produto_service.deleteProduto(id);
        res.status(204).send();
    } catch (error) {
        res.status(404).json({ error: "Produto não encontrado" });
    }
};