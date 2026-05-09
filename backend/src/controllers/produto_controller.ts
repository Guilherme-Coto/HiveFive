import { type Request, type Response } from 'express';
import * as produto_service from '../services/produto_service.js';
import { searchProducts, getProductSuggestions } from '../services/api/open_products_service.js';
import {  
    produtoCreateExternoSchema, 
    produtoUpdateSchema, 
    produtoID 
} from '../schemas/produto_schema.js';

// GET /produto?utilizador_id=1

export const getAllProdutosController = async (req: Request, res: Response) => {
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

// GET /produto/:id

export const getProdutoByIdController = async (req: Request, res: Response) => {
    const result = produtoID.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }
    
    const id = result.data.id;
    const produto = await produto_service.findProdutoById(id);
    if (!produto) return res.status(404).json({ error: "Produto não encontrado" });
    res.json(produto);
};

// POST /produto - Cria produto apenas com API externa
export const createProdutoController = async (req: Request, res: Response) => {
    // Validar com o schema
    const result = produtoCreateExternoSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }

    const { nome, utilizador_id } = result.data;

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
                preco: null,
                loja: null
            };
        } else {
            dadosProduto = {
                nome: nome,
                codigo_barras: null,
                marca: null,
                categorias: null,
                imagem_url: null,
                preco: null,
                loja: null
            };
        }

        const novoProduto = await produto_service.createProdutoComDadosExternos(dadosProduto, utilizador_id);
        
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
    const resultID = produtoID.safeParse(req.params);
    if (!resultID.success) {
        return res.status(400).json({ errors: resultID.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }
    
    const resultBody = produtoUpdateSchema.safeParse(req.body);
    if (!resultBody.success) {
        return res.status(400).json({ errors: resultBody.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }
    
    try {
        const updated = await produto_service.updateProduto(resultID.data.id, resultBody.data);
        if (!updated) return res.status(404).json({ error: "Produto não encontrado" });
        res.json(updated);
    } catch (error) {
        res.status(400).json({ error: "Erro ao atualizar" });
    }
};

// DELETE /produto/:id

export const deleteProdutoController = async (req: Request, res: Response) => {
    const result = produtoID.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }
    
    try {
        await produto_service.deleteProduto(result.data.id);
        res.status(204).send();
    } catch (error) {
        res.status(404).json({ error: "Produto não encontrado" });
    }
};