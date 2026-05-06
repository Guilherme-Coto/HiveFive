import { type Request, type Response } from 'express';
import * as produto_service from '../services/produto_service.js';
import { produtoCreateSchema, produtoUpdateSchema, produtoID } from '../schemas/produto_schema.js';

// GET /produto?utilizador_id=1
export const getAllProdutosController = async (req: Request, res: Response) => {
    const { utilizador_id } = req.query;
    
    // Se tiver filtro de utilizador, retorna produtos que esse utilizador segue
    if (utilizador_id) {
        const id = parseInt(utilizador_id as string);
        if (isNaN(id)) {
            return res.status(400).json({ error: "ID do utilizador inválido" });
        }
        const produtos = await produto_service.findProdutosByUtilizador(id);
        return res.json(produtos);
    }
    
    // Sem filtros, retorna todos os produtos
    const produtos = await produto_service.findAllProdutos();
    res.json(produtos);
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

// GET /produto/utilizador/:utilizador_id (path param - compatibilidade)
export const getProdutosByUtilizadorController = async (req: Request, res: Response) => {
    const utilizador_id = parseInt(req.params.utilizador_id as string);
    if (isNaN(utilizador_id)) {
        return res.status(400).json({ error: "ID do utilizador inválido" });
    }
    
    const produtos = await produto_service.findProdutosByUtilizador(utilizador_id);
    res.json(produtos);
};

// POST /produto
export const createProdutoController = async (req: Request, res: Response) => {
    const result = produtoCreateSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }

    try {
        const { nome, preco, url, loja } = result.data;
        const newProduto = await produto_service.createProduto(nome, preco, url, loja);
        res.status(201).json(newProduto);
    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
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