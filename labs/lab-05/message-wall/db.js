const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

// Store the SQLite database file inside the message-wall folder
const DB_PATH = path.join(__dirname, "messages.db");
const db = new DatabaseSync(DB_PATH);

/**
 * Initialize the SQLite database and create the messages table if needed.
 */
function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

/**
 * Retrieve all messages ordered from newest to oldest.
 * @returns {Array<{id: number, content: string, created_at: string}>}
 */
function getAllMessages() {
  const statement = db.prepare(
    "SELECT id, content, created_at FROM messages ORDER BY id DESC"
  );
  return statement.all();
}

/**
 * Save a new message to the database and return the saved row.
 * @param {string} content
 * @returns {{id: number, content: string, created_at: string}}
 */
function createMessage(content) {
  const insertStatement = db.prepare(
    "INSERT INTO messages (content) VALUES (?)"
  );
  const result = insertStatement.run(content);

  const selectStatement = db.prepare(
    "SELECT id, content, created_at FROM messages WHERE id = ?"
  );
  return selectStatement.get(result.lastInsertRowid);
}

module.exports = {
  DB_PATH,
  initDb,
  getAllMessages,
  createMessage
};
