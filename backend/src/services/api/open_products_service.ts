const API_BASE_URL = 'https://world.openproductsfacts.org';

//Interface para o produto retornado pela API
interface OpenProductsFactsProduct {
    code: string;
    product_name?: string;
    brands?: string;
    categories?: string;
    image_url?: string;
    quantity?: string;
    packaging?: string;
    countries?: string;
}

//Interface para o produto formatado da nossa aplicação
export interface FormattedProduct {
    codigo_barras: string;
    nome: string;
    marca: string;
    categorias: string;
    imagem_url: string | null;
    quantidade: string | null;
    embalagem: string | null;
    paises: string | null;
    fonte: string;
}

/**Pesquisa produtos na Open Products Facts por nome
@param searchTerm - Termo de pesquisa (ex: "smartphone", "telemovel")
@returns Promise com array de produtos formatados*/
export const searchProducts = async (searchTerm: string): Promise<FormattedProduct[]> => {
    if (!searchTerm || searchTerm.trim() === '') {
        return [];
    }

    const url = `${API_BASE_URL}/cgi/search.pl?search_terms=${encodeURIComponent(searchTerm)}&search_simple=1&action=process&json=1&page_size=10`;

    try {
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'HiveFive - Projeto Académico - contact@hivefive.pt'
            }
        });

        if (!response.ok) {
            throw new Error(`Erro na API: ${response.status}`);
        }

        const data = await response.json();

        if (!data || !data.products || data.products.length === 0) {
            return [];
        }

        return data.products.map((product: OpenProductsFactsProduct) => ({
            codigo_barras: product.code,
            nome: product.product_name || "Nome não disponível",
            marca: product.brands || "Marca não disponível",
            categorias: product.categories || "Categoria não disponível",
            imagem_url: product.image_url || null,
            quantidade: product.quantity || null,
            embalagem: product.packaging || null,
            paises: product.countries || null,
            fonte: "Open Products Facts"
        }));
    } catch (error) {
        console.error("Erro ao pesquisar na Open Products Facts:", error);
        return [];
    }
};

/**Obtém um produto específico por código de barras
@param barcode - Código de barras do produto
@returns Promise com o produto formatado ou null*/
export const getProductByBarcode = async (barcode: string): Promise<FormattedProduct | null> => {
    const url = `${API_BASE_URL}/api/v2/product/${barcode}`;

    try {
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'HiveFive - Projeto Académico - contact@hivefive.pt'
            }
        });

        if (!response.ok) {
            throw new Error(`Erro na API: ${response.status}`);
        }

        const data = await response.json();

        if (!data || !data.product) {
            return null;
        }

        const product = data.product;

        return {
            codigo_barras: product.code,
            nome: product.product_name || "Nome não disponível",
            marca: product.brands || "Marca não disponível",
            categorias: product.categories || "Categoria não disponível",
            imagem_url: product.image_url || null,
            quantidade: product.quantity || null,
            embalagem: product.packaging || null,
            paises: product.countries || null,
            fonte: "Open Products Facts"
        };
    } catch (error) {
        console.error("Erro ao obter produto por código de barras:", error);
        return null;
    }
};

/**Obtém sugestões de produtos para autocomplete
@param prefix - Prefixo da palavra (ex: "telem", "smart")
@returns Promise com array de sugestões*/
export const getProductSuggestions = async (prefix: string): Promise<string[]> => {
    if (!prefix || prefix.trim().length < 2) {
        return [];
    }

    const url = `${API_BASE_URL}/cgi/search.pl?search_terms=${encodeURIComponent(prefix)}&search_simple=1&action=process&json=1&page_size=5`;

    try {
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'HiveFive - Projeto Académico - contact@hivefive.pt'
            }
        });

        if (!response.ok) {
            throw new Error(`Erro na API: ${response.status}`);
        }

        const data = await response.json();

        if (!data || !data.products || data.products.length === 0) {
            return [];
        }

        // Devolve apenas os nomes dos produtos (sem duplicados)
        const sugestoes: string[] = [];

        for (const product of data.products) {
            const nome = product.product_name;
            if (nome && typeof nome === 'string' && nome.trim() !== '') {
                if (!sugestoes.includes(nome)) {
                    sugestoes.push(nome);
                }
                if (sugestoes.length >= 5) break;
            }
        }

        return sugestoes;
    } catch (error) {
        console.error("Erro ao obter sugestões:", error);
        return [];
    }
};