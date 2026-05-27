import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../server';

describe('API de Publicações (CRUD Completo)', () => {
  let token: string;
  let novaComunidadeId: number;
  let publicacaoId: number;
  let utilId: number;
  let novoUtilizadorId: number;
  const emailTeste = `test${Date.now()}@example.com`;


  beforeAll(async () => {
    // 1. Criar utilizador
    const userRes = await request(app)
      .post('/utilizador/')
      .send({ nome: "Test User", email: emailTeste, password: 'Password#123' });

    novoUtilizadorId = userRes.body.id;
    // 2. Login
    const loginRes = await request(app)
      .post('/login')
      .send({ email: emailTeste, password: 'Password#123' });

    token = loginRes.body.token;
    const res = await request(app)
      .post('/comunidade/')
      .set('Authorization', `Bearer ${token}`)
      .send({
        nome: "Colmeia de Teste",
        descricao: "Comunidade para testes",
        regras: "Ser simpático, ser responsável pelo mel que traz",
        topicoId: 1
      });
    novaComunidadeId = res.body.id;
    console.log(novoUtilizadorId)
    console.log(novaComunidadeId)
  });


  // POST
  it('POST: Deve criar uma nova publicação', async () => {
    const res = await request(app)
      .post('/publicacao/')
      .set('Authorization', `Bearer ${token}`)
      .send({
        mensagem: "Olá, esta é uma publicação de teste!",
        midia: "url_da_midia",
        tipo: "publico",
        comunidadeId: novaComunidadeId,
        utilizadorId: novoUtilizadorId
      });
    if (res.status !== 201) {
     console.log("ERRO DETALHADO POST PUB:", res.body);
    }
    expect(res.status).toBe(201);
    publicacaoId = res.body.data.id ;
    expect(publicacaoId).toBeDefined();
  });

  // GET
  it('GET: Deve listar todas as publicações', async () => {
    const res = await request(app).get('/publicacao/');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  // GET
  it('GET: Deve retornar uma publicação específica', async () => {
    const res = await request(app)
      .get(`/publicacao/${publicacaoId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
  });

  // PUT
  it('PUT: Deve atualizar uma publicação', async () => {
    const res = await request(app)
      .put(`/publicacao/${publicacaoId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        mensagem: "Mensagem editada!",
        tipo: "publico",
        utilizadorId: novoUtilizadorId,
        comunidadeId: novaComunidadeId,
      });
    if (res.status !== 200) {
     console.log("ERRO DETALHADO PUT PUB:", res.body);
    }
    expect(res.status).toBe(200);
  });

  // DELETE
  it('DELETE: Deve remover uma publicação', async () => {
    const res = await request(app)
      .delete(`/publicacao/${publicacaoId}`)
      .set('Authorization', `Bearer ${token}`);
    if (res.status !== 200) {
     console.log("ERRO DETALHADO DELETE PUB:", res.body);
    }
    expect(res.status).toBe(200);
  });
  it('DELETE: Deve remover a comunidade criada', async () => {
    const res = await request(app)
      .delete(`/comunidade/${novaComunidadeId}`)
      .set('Authorization', `Bearer ${token}`);
    if (res.status !== 200) {
     console.log("ERRO DETALHADO DELETE:", res.body);
   }
    expect(res.status).toBe(200); //
  });
  it('DELETE: Deve remover o utilizador criado', async () => {
    const res = await request(app)
      .delete(`/utilizador/${novoUtilizadorId}`)
      .set('Authorization', `Bearer ${token}`);
    if (res.status !== 200) {
        console.log("DETALHE DO ERRO DELETE USER:", res.body);
    }
    expect(res.status).toBe(200);
  });
});