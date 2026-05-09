// backend/src/services/produto_service.ts

import { Produto } from '../../mongose/produto.js';

// Serviço que retorna todos os produtos na base de dados
export const findAllProdutos = async () => {
    const produtos = await Produto.find({}).sort({ timestamp: -1 }).lean();
    return produtos;
};

// Serviço que retorna um produto pelo ID
export const findProdutoById = async (id: string) => {
    const produto = await Produto.findById(id).lean();
    return produto;
};

// Serviço que retorna produtos com filtro
export const findProdutosComFiltro = async (filtro: any) => {
    return await Produto.find(filtro).sort({ timestamp: -1 }).lean();
};

// Serviço que retorna produtos que um utilizador segue
export const findProdutosByUtilizador = async (utilizador_id: number) => {
    const produtos = await Produto.find({ 
        "metadata.seguidores": utilizador_id 
    }).sort({ timestamp: -1 }).lean();
    return produtos;
};

// Adicionar seguidor a um produto
export const adicionarSeguidor = async (produtoId: string, utilizador_id: number) => {
    const produto = await Produto.findById(produtoId);
    if (!produto) return null;
    
    const metadata = produto.metadata;
    if (!metadata.seguidores) {
        metadata.seguidores = [];
    }
    if (!metadata.seguidores.includes(utilizador_id)) {
        metadata.seguidores.push(utilizador_id);
        await produto.save();
    }
    return produto;
};

// Remover seguidor de um produto
export const removerSeguidor = async (produtoId: string, utilizador_id: number) => {
    const produto = await Produto.findById(produtoId);
    if (!produto) return null;
    
    const metadata = produto.metadata;
    if (metadata.seguidores) {
        metadata.seguidores = metadata.seguidores.filter((id: number) => id !== utilizador_id);
        await produto.save();
    }
    return produto;
};

// Serviço que cria um produto com dados da API externa
export const createProdutoComDadosExternos = async (dados: any, utilizador_id: number) => {
    const existente = await Produto.findOne({
        "metadata.nome": { $regex: new RegExp(`^${dados.nome}$`, 'i') }
    });
    
    if (existente) {
        throw new Error("Produto já existe");
    }
    
    const novoProduto = await Produto.create({
        metadata: {
            nome: dados.nome,
            codigo_barras: dados.codigo_barras,
            marca: dados.marca,
            categorias: dados.categorias,
            imagem_url: dados.imagem_url,
            preco_atual: dados.preco,
            url_produto: dados.url,
            loja: dados.loja,
            seguidores: []
        },
        timestamp: new Date()
    });
    return novoProduto;
};

// Serviço que atualiza um produto
export const updateProduto = async (id: string, updates: any) => {
    const produto = await Produto.findByIdAndUpdate(id, updates, { new: true });
    return produto;
};

// Serviço que elimina um produto na base de dados
export const deleteProduto = async (id: string) => {
    const produto = await Produto.findByIdAndDelete(id);
    if (!produto) throw new Error("Produto não encontrado");
    return produto;
};