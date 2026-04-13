import { Produto } from '../../mongose/produto.js';

//Serviço que retorna todos os produtos na base de dados
export const findAllProdutos = async () => {
    const produtos = await Produto.find({}).sort({ timestamp: -1 }).lean();
    return produtos;
};

//Serviço que retorna um produto por ID
export const findProdutoById = async (id: string) => {
    const produto = await Produto.findById(id).lean();
    return produto;
};

//Serviço que pesquisa produtos por nome
export const searchProdutosByName = async (nome: string) => {
    const produtos = await Produto.find({
        "metadata.nome": { $regex: nome, $options: 'i' }
    }).lean();
    return produtos;
};

//Serviço que cria um produto na base de dados e retorna-o
export const createProduto = async (nome: string, preco: number, url: string, loja: string) => {
    const produto = await Produto.create({
        metadata: {
            nome,
            preco_atual: preco,
            url_produto: url,
            loja,
            seguidores: []
        },
        timestamp: new Date()
    });
    return produto;
};

//Serviço que segue um produto
export const seguirProduto = async (id: string, utilizador_id: number) => {
    const produto = await Produto.findById(id);
    if (!produto) throw new Error("Produto não encontrado");
    if (!produto.metadata.seguidores.includes(utilizador_id)) {
        produto.metadata.seguidores.push(utilizador_id);
        produto.timestamp = new Date();
        await produto.save();
    }
    return produto;
};

//Serviço que deixa de seguir um produto
export const deixarSeguirProduto = async (id: string, utilizador_id: number) => {
    const produto = await Produto.findById(id);
    if (!produto) throw new Error("Produto não encontrado");
    produto.metadata.seguidores = produto.metadata.seguidores.filter((id: number) => id !== utilizador_id);
    produto.timestamp = new Date();
    await produto.save();
    return produto;
};

//Serviço que atualiza o preço de um produto
export const atualizarPreco = async (id: string, preco: number) => {
    const produto = await Produto.findById(id);
    if (!produto) throw new Error("Produto não encontrado");
    
    if (!produto.metadata.historico_precos) produto.metadata.historico_precos = [];
    produto.metadata.historico_precos.push({ preco: produto.metadata.preco_atual, data: new Date() });
    produto.metadata.preco_atual = preco;
    produto.timestamp = new Date();
    await produto.save();
    return produto;
};

//Serviço que elimina um produto na base de dados
export const deleteProduto = async (id: string) => {
    const produto = await Produto.findByIdAndDelete(id);
    if (!produto) throw new Error("Produto não encontrado");
    return produto;
};