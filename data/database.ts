import * as SQLite from 'expo-sqlite';

const NOME_BANCO = 'jogoteca.db';

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  senha: string;
}

export type StatusJogo = 'zerado' | 'jogando' | 'desejo';

export interface Jogo {
  id: number;
  usuario_id: number;
  nome: string;
  genero: string;
  plataforma: string;
  status: StatusJogo;
  descricao: string;
}

export async function setupDatabase(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync(NOME_BANCO);
  await db.execAsync(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      senha TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS jogos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL,
      nome TEXT NOT NULL,
      genero TEXT NOT NULL,
      plataforma TEXT NOT NULL,
      status TEXT NOT NULL,
      descricao TEXT,
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
    );
  `);
  return db;
}

export const dbService = {
  async cadastrarUsuario(db: SQLite.SQLiteDatabase, nome: string, email: string, senha: string) {
    return await db.runAsync(
      'INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)',
      [nome, email, senha]
    );
  },

  async buscarUsuarioPorEmail(db: SQLite.SQLiteDatabase, email: string): Promise<Usuario | null> {
    return await db.getFirstAsync<Usuario>(
      'SELECT * FROM usuarios WHERE email = ?',
      [email]
    );
  },

  async buscarUsuarioPorId(db: SQLite.SQLiteDatabase, id: number): Promise<Usuario | null> {
    return await db.getFirstAsync<Usuario>(
      'SELECT * FROM usuarios WHERE id = ?',
      [id]
    );
  },

  async createJogo(
    db: SQLite.SQLiteDatabase,
    usuarioId: number,
    nome: string,
    genero: string,
    plataforma: string,
    status: StatusJogo,
    descricao: string
  ) {
    return await db.runAsync(
      'INSERT INTO jogos (usuario_id, nome, genero, plataforma, status, descricao) VALUES (?, ?, ?, ?, ?, ?)',
      [usuarioId, nome, genero, plataforma, status, descricao]
    );
  },

  async getAllJogosPorUsuario(db: SQLite.SQLiteDatabase, usuarioId: number): Promise<Jogo[]> {
    return await db.getAllAsync<Jogo>(
      'SELECT * FROM jogos WHERE usuario_id = ? ORDER BY nome ASC',
      [usuarioId]
    );
  },

  async getJogoPorId(db: SQLite.SQLiteDatabase, id: number): Promise<Jogo | null> {
    return await db.getFirstAsync<Jogo>(
      'SELECT * FROM jogos WHERE id = ?',
      [id]
    );
  },

  async updateJogo(
    db: SQLite.SQLiteDatabase,
    id: number,
    nome: string,
    genero: string,
    plataforma: string,
    status: StatusJogo,
    descricao: string
  ) {
    return await db.runAsync(
      'UPDATE jogos SET nome = ?, genero = ?, plataforma = ?, status = ?, descricao = ? WHERE id = ?',
      [nome, genero, plataforma, status, descricao, id]
    );
  },

  async deleteJogo(db: SQLite.SQLiteDatabase, id: number) {
    return await db.runAsync('DELETE FROM jogos WHERE id = ?', [id]);
  },

  async contarJogosPorStatus(db: SQLite.SQLiteDatabase, usuarioId: number, status: StatusJogo): Promise<number> {
    const resultado = await db.getFirstAsync<{ total: number }>(
      'SELECT COUNT(*) AS total FROM jogos WHERE usuario_id = ? AND status = ?',
      [usuarioId, status]
    );
    return resultado?.total ?? 0;
  },
};
