import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../server';

describe('API de Utilizadores (CRUD Completo)', () => {
  let novoUtilizadorId: number;
  let token: string;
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
  // POST
  it('POST: Deve criar um novo utilizador', async () => {
    const emailUnico = `novo${Date.now()}@example.com`;
    const res = await request(app)
      .post('/utilizador/')
      .send({ nome: "Outro User", email: emailUnico, password: "Password#123" });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
  });
  // GET
  it('GET: Deve listar todos os utilizadores', async () => {
    const res = await request(app).get('/utilizador/');
    expect(res.status).toBe(200);
  });

  // PUT
  it('PUT: Deve atualizar o nome do utilizador', async () => {
    const res = await request(app)
      .put(`/utilizador/${novoUtilizadorId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ nome: "Nome Atualizado" });
    if (res.status !== 200) {
     console.log("ERRO DETALHADO PUT USER:", res.body);
    }
    expect(res.status).toBe(200);
  });

  // DELETE
  it('DELETE: Deve remover o utilizador criado', async () => {
    const res = await request(app)
      .delete(`/utilizador/${novoUtilizadorId}`)
      .set('Authorization', `Bearer ${token}`);
    if (res.status !== 200) {
        console.log("DETALHE DO ERRO DELETE USER:", res.body);
    }
    expect(res.status).toBe(200);
  });

  it('Deve falhar ao fazer login com credenciais erradas', async () => {
    const res = await request(app)
      .post('/login')
      .send({ email: 'errado@email.com', password: '123' });

    expect(res.status).toBe(401);
  });
});