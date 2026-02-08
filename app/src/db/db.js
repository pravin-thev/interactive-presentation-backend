const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database(path.resolve(__dirname, 'db.sqlite'), (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
    }
});

const initDB = () => {
  // 
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS presentations (
        id TEXT PRIMARY KEY,
        current_poll_index INTEGER DEFAULT -1
      );
    `);
    db.run(`
      CREATE TABLE IF NOT EXISTS polls (
        id TEXT PRIMARY KEY,
        presentation_id TEXT,
        question TEXT,
        options TEXT,
        FOREIGN KEY (presentation_id) REFERENCES presentations(id)
      );
      `);
  });
};

initDB();

module.exports = db;