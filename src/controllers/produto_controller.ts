import { type Request, type Response } from 'express';
import * as produto_service from '../services/produto_service.js';

//Função que chama o serviço de ir buscar todos os produtos
export const getProdutosController = async (req: Request, res: Response) => {
    const produtos = await produto_service.findAllProdutos();
    res.json(produtos);
};

//Função que chama o serviço de ir buscar um produto por ID
export const getProdutoByIdController = async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const produto = await produto_service.findProdutoById(id);
    if (!produto) return res.status(404).json({ error: "Produto não encontrado" });
    res.json(produto);
};

//Função que chama o serviço de pesquisar produtos por nome
export const searchProdutosController = async (req: Request, res: Response) => {
    const nome = req.params.nome as string;
    const produtos = await produto_service.searchProdutosByName(nome);
    res.json(produtos);
};

//Função que chama o serviço para criar um produto
export const createProdutoController = async (req: Request, res: Response) => {
    try {
        const { nome, preco, url, loja } = req.body;
        const newProduto = await produto_service.createProduto(nome, preco, url, loja);
        res.status(201).json(newProduto);
    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
    }
};

//Função que chama o serviço para seguir um produto
export const seguirProdutoController = async (req: Request, res: Response) => {
    try{
        const id = req.params.id as string;
        const { utilizador_id } = req.body;
        const produto = await produto_service.seguirProduto(id, utilizador_id);
        res.status(200).json(produto);
    } catch(error){
        res.status(404).json({ error: "Produto não encontrado" });
    }
};

//Função que chama o serviço para deixar de seguir um produto
export const deixarSeguirProdutoController = async (req: Request, res: Response) => {
    try{
        const id = req.params.id as string;
        const { utilizador_id } = req.body;
        const produto = await produto_service.deixarSeguirProduto(id, utilizador_id);
        res.status(200).json(produto);
    } catch(error){
        res.status(404).json({ error: "Produto não encontrado" });
    }
};

//Função que chama o serviço para atualizar o preço de um produto
export const atualizarPrecoProdutoController = async (req: Request, res: Response) => {
    try{
        const id = req.params.id as string;
        const { preco } = req.body;
        const produto = await produto_service.atualizarPreco(id, preco);
        res.status(200).json(produto);
    } catch(error){
        res.status(404).json({ error: "Produto não encontrado" });
    }
};

//Função que chama o serviço para eliminar um produto
export const eliminarProdutoController = async (req: Request, res: Response) => {
    try{
        const id = req.params.id as string;
        await produto_service.deleteProduto(id);
        res.status(204).send();
    } catch(error){
        res.status(404).json({ error: "Produto não encontrado" });
    }
};