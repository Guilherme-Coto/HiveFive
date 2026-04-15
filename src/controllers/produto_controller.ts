import { type Request, type Response } from 'express';
import * as produto_service from '../services/produto_service.js';
import { produtoCreateSchema, produtoID } from '../schemas/produto_schema.js';

//Função que chama o serviço de ir buscar todos os produtos
export const getAllProdutosController = async (req: Request, res: Response) => {
    const produtos = await produto_service.findAllProdutos();
    res.json(produtos);
};

//Função que chama o serviço de ir buscar um produto pelo ID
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

//Função que chama o serviço de ir buscar produtos que um utilizador segue
export const getProdutosByUtilizadorController = async (req: Request, res: Response) => {
    const utilizador_id = parseInt(req.params.utilizador_id as string);
    if (isNaN(utilizador_id)) return res.status(400).json({ error: "ID do utilizador inválido" });
    
    const produtos = await produto_service.findProdutosByUtilizador(utilizador_id);
    res.json(produtos);
};

//Função que chama o serviço para criar um produto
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

//Função que chama o serviço para atualizar um produto
export const updateProdutoController = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        const updates = req.body;
        const updated = await produto_service.updateProduto(id, updates);
        if (!updated) return res.status(404).json({ error: "Produto não encontrado" });
        res.json(updated);
    } catch (error) {
        res.status(400).json({ error: "Erro ao atualizar" });
    }
};

//Função que chama o serviço para eliminar um produto
export const deleteProdutoController = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        await produto_service.deleteProduto(id);
        res.status(204).send();
    } catch (error) {
        res.status(404).json({ error: "Produto não encontrado" });
    }
};