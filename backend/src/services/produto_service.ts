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
        seguidores: utilizador_id 
    }).sort({ timestamp: -1 }).lean();
    return produtos;
};

// Serviço que cria um produto na base de dados e retorna-o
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

export const createProdutoComDadosExternos = async (dados: any, utilizador_id: number) => {
    // Verificar se já existe produto com este nome
    const existente = await Produto.findOne({
        "metadata.nome": { $regex: new RegExp(`^${dados.nome}$`, 'i') }
    });
    
    // Criar novo produto com dados da API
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
            seguidores: [utilizador_id]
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