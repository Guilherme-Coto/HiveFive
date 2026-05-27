import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../server';

describe('API de Comunidades (CRUD Completo)', () => {
  let token: string;
  let novaComunidadeId: number;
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
  });

  //POST
  it('POST: Deve criar uma nova comunidade', async () => {
    const res = await request(app)
      .post('/comunidade/')
      .set('Authorization', `Bearer ${token}`)
      .send({
        nome: "Colmeia de Teste",
        descricao: "Comunidade para testes",
        regras: "Não picar, ser simpático, ser responsável pelo mel que traz",
        topicoId: 1
      });

    expect(res.status).toBe(201); //
    expect(res.body).toHaveProperty('id');
    novaComunidadeId = res.body.id;
    //Moderador para haver autorizações
    const modRes = await request(app)
      .post('/moderador/')
      .set('Authorization', `Bearer ${token}`)
      .send({
        id_utilizador: novoUtilizadorId,
        id_comunidade: novaComunidadeId,
    });
    await new Promise(resolve => setTimeout(resolve, 500));
  });

  //GET
  it('GET: Deve listar todas as comunidades', async () => {
    const res = await request(app).get('/comunidade/');
    expect(res.status).toBe(200); //
    expect(Array.isArray(res.body)).toBe(true);
  });

  //PUT
  it('PUT: Deve atualizar a comunidade criada', async () => {
    const res = await request(app)
      .put(`/comunidade/${novaComunidadeId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ nome: "Colmeia Atualizada" });
    if (res.status !== 200) {
     console.log("ERRO DETALHADO PUT:", res.body);
    }
    expect(res.status).toBe(200); //
  });

  //DELETE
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