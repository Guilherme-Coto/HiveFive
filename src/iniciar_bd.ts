import { prisma } from './lib/prisma.js';
import { Comunidade } from './../mongose/comunidade.js'


async function eliminar_dados() {
    await prisma.salvo.deleteMany();
    await prisma.like.deleteMany();
    await prisma.comentario.deleteMany();
    await prisma.publicacao.deleteMany();
    await prisma.membro.deleteMany();
    await prisma.moderador.deleteMany();
    await prisma.criador.deleteMany();
    await prisma.sessao.deleteMany();
    await prisma.evento.deleteMany();
    await prisma.subComunidade.deleteMany();
    await prisma.comunidade.deleteMany();
    await prisma.topico.deleteMany();
    await prisma.utilizador.deleteMany();

    console.log("Dados eliminados com sucesso.")
}

async function inicializa_dados() {
    const topicos = await Promise.all([
        prisma.topico.create({ data: { nome: "Tecnologia",   descricao: "Tudo sobre tecnologia e inovação" } }),
        prisma.topico.create({ data: { nome: "Desporto",     descricao: "Notícias e debates desportivos" } }),
        prisma.topico.create({ data: { nome: "Arte",         descricao: "Expressão artística e criatividade" } }),
        prisma.topico.create({ data: { nome: "Ciência",      descricao: "Descobertas e avanços científicos" } }),
        prisma.topico.create({ data: { nome: "Gastronomia",  descricao: "Receitas, restaurantes e culinária" } }),
    ]);

    const comunidades = await Promise.all(
        [
        { nome: "TechHub",       descricao: "Comunidade de tecnologia",   regras: "Sem spam. Respeito mútuo.", topicoId: topicos[0].id },
        { nome: "SportZone",     descricao: "Comunidade de desporto",     regras: "Sem insultos. Fair-play.", topicoId: topicos[1].id },
        { nome: "ArtSpace",      descricao: "Comunidade de arte",         regras: "Sem plágio. Crédito obrigatório.", topicoId: topicos[2].id },
        { nome: "ScienceWorld",  descricao: "Comunidade de ciência",      regras: "Fontes fidedignas. Sem desinformação.", topicoId: topicos[3].id },
        { nome: "FoodLovers",    descricao: "Comunidade de gastronomia",  regras: "Partilha com respeito. Sem publicidade.", topicoId: topicos[4].id },
        ].map((c) => prisma.comunidade.create({ data: c }))
    );

    //insere a comunidade na base de dados Mongo
    for (let i: number = 0; i < comunidades.length; i++) {
        await Comunidade.create({
            metadata: {
                comunidadeId: comunidades[i].id,
                nome: comunidades[i].nome,
                descricao: comunidades[i].descricao,
                regras: comunidades[i].regras,
                topico: {
                    nome: topicos[i].nome, //nesta altura obrigatoriamente vai existir um tópico
                    id: topicos[i].id,
                },
            },
            tipo: "comunidade",
        });
    }

  

    const subComunidades = await Promise.all(
        [
        { nome: "Inteligência Artificial", descricao: "IA e machine learning",    regras: "Respeito e rigor técnico.", comunidadePaiId: comunidades[0].id },
        { nome: "Futebol",                 descricao: "Debates de futebol",        regras: "Sem ofensas a clubes.", comunidadePaiId: comunidades[1].id },
        { nome: "Fotografia",              descricao: "Arte fotográfica",          regras: "Apenas fotos originais.", comunidadePaiId: comunidades[2].id },
        { nome: "Astronomia",              descricao: "Universo e espaço",         regras: "Sem pseudociência.", comunidadePaiId: comunidades[3].id },
        { nome: "Receitas Veganas",        descricao: "Culinária plant-based",     regras: "Sem produtos animais nas receitas.", comunidadePaiId: comunidades[4].id },
        ].map((s) => prisma.subComunidade.create({ data: s }))
    );

    //insere as subcomunidades na base de dados Mongo
    for (let i: number = 0; i < subComunidades.length; i++) {
        await Comunidade.create({
            metadata: {
                comunidadeId: subComunidades[i].id,
                nome: subComunidades[i].nome,
                descricao: subComunidades[i].descricao,
                regras: subComunidades[i].regras,
                comunidadePai: comunidades[i].id
            },
            tipo: "subcomunidade",
        });
    }


    const nomesUtilizadores = [
        "Ana Silva",       "Bruno Costa",     "Carla Mendes",   "Diogo Ferreira",
        "Eva Santos",      "Filipe Oliveira", "Gabriela Lima",  "Hugo Pereira",
        "Inês Rodrigues",  "João Martins",    "Klara Sousa",    "Luís Carvalho",
        "Marta Pinto",     "Nuno Alves",      "Olga Ribeiro",   "Paulo Neves",
        "Rita Correia",    "Sérgio Monteiro", "Teresa Fonseca", "Ulisses Gomes",
    ];
    
    const utilizadores = await Promise.all(
        nomesUtilizadores.map((nome, i) =>
        prisma.utilizador.create({
            data: {
            nome,
            email: `${nome.toLowerCase().replace(/\s+/g, ".").normalize("NFD").replace(/[\u0300-\u036f]/g, "")}@exemplo.pt`,
            password: `hash_password_${i + 1}`,
            avatar: `https://i.pravatar.cc/150?img=${i + 1}`,
            },
        })
        )
    );


    const membrosDados: { id_utilizador: number; id_comunidade: number; tipo: string }[] = [
        { id_utilizador: utilizadores[0].id,  id_comunidade: comunidades[0].id,    tipo: "comunidade" },
        { id_utilizador: utilizadores[1].id,  id_comunidade: comunidades[1].id,    tipo: "comunidade" },
        { id_utilizador: utilizadores[2].id,  id_comunidade: comunidades[2].id,    tipo: "comunidade" },
        { id_utilizador: utilizadores[3].id,  id_comunidade: comunidades[3].id,    tipo: "comunidade" },
        { id_utilizador: utilizadores[4].id,  id_comunidade: comunidades[4].id,    tipo: "comunidade" },
        { id_utilizador: utilizadores[5].id,  id_comunidade: subComunidades[0].id, tipo: "subcomunidade" },
        { id_utilizador: utilizadores[6].id,  id_comunidade: subComunidades[1].id, tipo: "subcomunidade" },
        { id_utilizador: utilizadores[7].id,  id_comunidade: subComunidades[2].id, tipo: "subcomunidade" },
        { id_utilizador: utilizadores[8].id,  id_comunidade: subComunidades[3].id, tipo: "subcomunidade" },
        { id_utilizador: utilizadores[9].id,  id_comunidade: subComunidades[4].id, tipo: "subcomunidade" },
        { id_utilizador: utilizadores[10].id, id_comunidade: comunidades[0].id,    tipo: "comunidade" },
        { id_utilizador: utilizadores[11].id, id_comunidade: comunidades[1].id,    tipo: "comunidade" },
        { id_utilizador: utilizadores[12].id, id_comunidade: comunidades[2].id,    tipo: "comunidade" },
        { id_utilizador: utilizadores[13].id, id_comunidade: subComunidades[0].id, tipo: "subcomunidade" },
        { id_utilizador: utilizadores[14].id, id_comunidade: subComunidades[1].id, tipo: "subcomunidade" },
    ];
    
    //insere os membros 
    for (let i: number = 0; i < membrosDados.length; i++) {
        await Comunidade.findOneAndUpdate(
            { "metadata.comunidadeId": membrosDados[0].id_comunidade }, //encontra pelo id
            { 
            $push: { "metadata.membros": {
                id: membrosDados[0].id_utilizador,
            }}
            }
        );
    }


    await Promise.all(membrosDados.map((m) => prisma.membro.create({ data: m })));

    const criadoresComunidades = await Promise.all(
        comunidades.map((c, i) =>
        prisma.criador.create({
            data: {
            id_utilizador: utilizadores[i].id,
            id_comunidade: c.id,
            },
        })
        )
    );
    
    const criadoresSubComunidades = await Promise.all(
        subComunidades.map((s, i) =>
        prisma.criador.create({
            data: {
            id_utilizador: utilizadores[i + 5].id,
            id_comunidade: comunidades[i].id, // ligada à comunidade pai
            },
        })
        )
    );
    
    const moderadoresDados = [
        { id_utilizador: utilizadores[15].id, id_comunidade: comunidades[0].id },
        { id_utilizador: utilizadores[16].id, id_comunidade: comunidades[1].id },
        { id_utilizador: utilizadores[17].id, id_comunidade: comunidades[2].id },
        { id_utilizador: utilizadores[18].id, id_comunidade: comunidades[3].id },
        { id_utilizador: utilizadores[19].id, id_comunidade: comunidades[4].id },
        { id_utilizador: utilizadores[0].id,  id_comunidade: comunidades[1].id },
        { id_utilizador: utilizadores[1].id,  id_comunidade: comunidades[2].id },
        { id_utilizador: utilizadores[2].id,  id_comunidade: comunidades[3].id },
        { id_utilizador: utilizadores[3].id,  id_comunidade: comunidades[4].id },
        { id_utilizador: utilizadores[4].id,  id_comunidade: comunidades[0].id },
    ];

    await Promise.all(moderadoresDados.map((m) => prisma.moderador.create({ data: m })));


    const tiposPublicacao = ["texto", "imagem", "video", "link"];
    const mensagensPublicacao = [
        "Qual é a vossa opinião sobre o futuro da IA generativa?",
        "Fica a análise do jogo de ontem. Que exibição incrível!",
        "Partilho o meu novo projeto de pintura digital ",
        "Novo estudo sobre buracos negros publicado na Nature.",
        "Experimentei esta receita vegana e ficou simplesmente deliciosa!",
        "Os melhores frameworks de 2024 para desenvolvimento web.",
        "Preview do próximo campeonato – datas e grupos confirmados.",
        "Exposição de fotografia urbana no Museu de Arte Moderna.",
        "A teoria do multiverse explicada de forma simples.",
        "Receita de risotto de cogumelos sem lacticínios.",
        "Tutorial: como treinar um modelo de linguagem com dados próprios.",
        "Recorde histórico batido nos 100 metros rasos!",
        "Guia completo para iniciantes em aguarela.",
        "Descoberta de um novo exoplaneta potencialmente habitável.",
        "Top 10 restaurantes vegetarianos em Lisboa.",
        "Debate: cloud computing vs on-premise em 2024.",
        "O VAR ainda é necessário no futebol moderno?",
        "Museu virtual de arte contemporânea disponível online.",
        "Como a genómica está a mudar a medicina.",
        "Fermentação caseira: kombucha e kefir para iniciantes.",
    ];
    
    const publicacoes = await Promise.all(
        mensagensPublicacao.map((mensagem, i) =>
            prisma.publicacao.create({
            data: {
                utilizadorId:  utilizadores[i % utilizadores.length].id,
                comunidadeId:  comunidades[i % comunidades.length].id,
                mensagem,
                midia:         i % 3 === 0 ? `https://picsum.photos/seed/${i + 1}/800/600` : "",
                tipo:          tiposPublicacao[i % tiposPublicacao.length],
                total_likes:   0,
            },
            })
        )
    );

    const textosComentarios = [
        "Excelente ponto de vista, concordo plenamente!",
        "Tens alguma fonte para esta informação?",
        "Já experimentei e posso confirmar que funciona.",
        "Muito interessante, obrigado pela partilha!",
        "Discordo um pouco, mas percebo o argumento.",
        "Podes elaborar mais sobre este tópico?",
        "Incrível! Vou tentar replicar isto em casa.",
        "Há uns anos li algo semelhante, é fascinante.",
        "Quem mais já viu este fenómeno?",
        "Partilhei com os meus colegas, adoraram!",
    ];
    
    await Promise.all(
        textosComentarios.map((comentario, i) =>
            prisma.comentario.create({
            data: {
                publicacaoId: publicacoes[i % publicacoes.length].id,
                utilizadorId: utilizadores[(i + 5) % utilizadores.length].id,
                comentario,
            },
            })
        )
    );

    const likesDados = [
        { utilizadorId: utilizadores[0].id,  publicacaoId: publicacoes[0].id  },
        { utilizadorId: utilizadores[1].id,  publicacaoId: publicacoes[1].id  },
        { utilizadorId: utilizadores[2].id,  publicacaoId: publicacoes[2].id  },
        { utilizadorId: utilizadores[3].id,  publicacaoId: publicacoes[3].id  },
        { utilizadorId: utilizadores[4].id,  publicacaoId: publicacoes[4].id  },
        { utilizadorId: utilizadores[5].id,  publicacaoId: publicacoes[5].id  },
        { utilizadorId: utilizadores[6].id,  publicacaoId: publicacoes[6].id  },
        { utilizadorId: utilizadores[7].id,  publicacaoId: publicacoes[7].id  },
        { utilizadorId: utilizadores[8].id,  publicacaoId: publicacoes[8].id  },
        { utilizadorId: utilizadores[9].id,  publicacaoId: publicacoes[9].id  },
    ];

    await Promise.all(
        likesDados.map(async (like) => {
            await prisma.like.create({ data: like });
            // Incrementa o contador de likes na publicação
            await prisma.publicacao.update({
            where: { id: like.publicacaoId },
            data: { total_likes: { increment: 1 } },
            });
        })
    );

    const salvosDados = [
        { utilizadorId: utilizadores[10].id, publicacaoId: publicacoes[10].id },
        { utilizadorId: utilizadores[11].id, publicacaoId: publicacoes[11].id },
        { utilizadorId: utilizadores[12].id, publicacaoId: publicacoes[12].id },
        { utilizadorId: utilizadores[13].id, publicacaoId: publicacoes[13].id },
        { utilizadorId: utilizadores[14].id, publicacaoId: publicacoes[14].id },
    ];
    
    await Promise.all(salvosDados.map((s) => prisma.salvo.create({ data: s })));
    
}

eliminar_dados()
inicializa_dados()