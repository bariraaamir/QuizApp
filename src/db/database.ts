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
        CREATE TABLE IF NOT EXISTS settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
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

const INSERT_SQL = `INSERT INTO questions (category, text, option1, option2, option3, option4, correctIndex)
                    VALUES (?, ?, ?, ?, ?, ?, ?)`;

// CREATE: save a new question
export async function addQuestion(q: Question) {
  const db = await getDB();
  await db.runAsync(INSERT_SQL, [
    q.category,
    q.text,
    q.option1,
    q.option2,
    q.option3,
    q.option4,
    q.correctIndex,
  ]);
}

// CREATE: save many questions in ONE transaction (all are saved, or none).
// Questions whose text already exists are skipped. Returns how many were added.
export async function addQuestionsIfNew(list: Question[]): Promise<number> {
  const db = await getDB();
  let added = 0;
  await db.withTransactionAsync(async () => {
    for (const q of list) {
      const existing = await db.getFirstAsync<{ id: number }>(
        "SELECT id FROM questions WHERE text = ?",
        [q.text],
      );
      if (existing) continue; // skip duplicates
      await db.runAsync(INSERT_SQL, [
        q.category,
        q.text,
        q.option1,
        q.option2,
        q.option3,
        q.option4,
        q.correctIndex,
      ]);
      added++;
    }
  });
  return added;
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

// READ: search by question text or category.
// The characters \ % _ are escaped so they are searched as normal text, not as SQL wildcards.
export async function searchQuestions(term: string): Promise<Question[]> {
  const db = await getDB();
  const like = `%${term.replace(/[\\%_]/g, "\\$&")}%`;
  return await db.getAllAsync<Question>(
    `SELECT * FROM questions
     WHERE text LIKE ? ESCAPE '\\' OR category LIKE ? ESCAPE '\\'
     ORDER BY id DESC`,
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

// SCORES: delete the whole score history
export async function clearScores() {
  const db = await getDB();
  await db.runAsync("DELETE FROM scores");
}

// SETTINGS: read one saved setting (returns null if it was never saved)
export async function getSetting(key: string): Promise<string | null> {
  const db = await getDB();
  const row = await db.getFirstAsync<{ value: string }>(
    "SELECT value FROM settings WHERE key = ?",
    [key],
  );
  return row ? row.value : null;
}

// SETTINGS: save or overwrite one setting
export async function setSetting(key: string, value: string) {
  const db = await getDB();
  await db.runAsync(
    "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
    [key, value],
  );
}
