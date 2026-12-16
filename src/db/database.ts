import * as SQLite from "expo-sqlite";

// Shape of a single question
export type Question = {
  id?: number;
  category: string;
  text: string;
  option1: string;
  option2: string;
  option3: string;
  option4: string;
  correctIndex: number; // 0 to 3
};

// Shape of a saved quiz score
export type Score = {
  id: number;
  date: string;
  score: number;
  total: number;
};

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

// Open the database once, create the tables, and reuse the same connection
function getDB(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync("quiz.db");
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS questions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          category TEXT,
          text TEXT NOT NULL,
          option1 TEXT NOT NULL,
          option2 TEXT NOT NULL,
          option3 TEXT,
          option4 TEXT,
          correctIndex INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS scores (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          date TEXT NOT NULL,
          score INTEGER NOT NULL,
          total INTEGER NOT NULL
        );
      `);
      return db;
    })();
  }
  return dbPromise;
}

// Called once when the app starts
export async function initDB() {
  await getDB();
}

// CREATE: save a new question
export async function addQuestion(q: Question) {
  const db = await getDB();
  await db.runAsync(
    `INSERT INTO questions (category, text, option1, option2, option3, option4, correctIndex)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      q.category,
      q.text,
      q.option1,
      q.option2,
      q.option3,
      q.option4,
      q.correctIndex,
    ],
  );
}

// READ: get all questions
export async function getQuestions(): Promise<Question[]> {
  const db = await getDB();
  return await db.getAllAsync<Question>(
    "SELECT * FROM questions ORDER BY id DESC",
  );
}

// READ: get one question by id (used to fill the edit form)
export async function getQuestionById(id: number): Promise<Question | null> {
  const db = await getDB();
  return await db.getFirstAsync<Question>(
    "SELECT * FROM questions WHERE id = ?",
    [id],
  );
}

// READ: search by question text or category
export async function searchQuestions(term: string): Promise<Question[]> {
  const db = await getDB();
  const like = `%${term}%`;
  return await db.getAllAsync<Question>(
    "SELECT * FROM questions WHERE text LIKE ? OR category LIKE ? ORDER BY id DESC",
    [like, like],
  );
}

// UPDATE: change an existing question
export async function updateQuestion(id: number, q: Question) {
  const db = await getDB();
  await db.runAsync(
    `UPDATE questions
     SET category = ?, text = ?, option1 = ?, option2 = ?, option3 = ?, option4 = ?, correctIndex = ?
     WHERE id = ?`,
    [
      q.category,
      q.text,
      q.option1,
      q.option2,
      q.option3,
      q.option4,
      q.correctIndex,
      id,
    ],
  );
}

// DELETE: remove a question by id
export async function deleteQuestion(id: number) {
  const db = await getDB();
  await db.runAsync("DELETE FROM questions WHERE id = ?", [id]);
}

// SCORES: save the result of a finished quiz
export async function saveScore(score: number, total: number) {
  const db = await getDB();
  await db.runAsync(
    "INSERT INTO scores (date, score, total) VALUES (?, ?, ?)",
    [new Date().toISOString(), score, total],
  );
}

// SCORES: get all past scores, newest first
export async function getScores(): Promise<Score[]> {
  const db = await getDB();
  return await db.getAllAsync<Score>("SELECT * FROM scores ORDER BY id DESC");
}
