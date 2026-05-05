const fs = require('fs');
const { run } = require('jest');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

describe('the SQL in the `exercise.sql` file', () => {
  let db;
  let scriptPath;
  let cleanup;

  
function runScript(db, script) {
  const sql = fs.readFileSync(script, 'utf8');
  return new Promise((resolve, reject) => {
    db.all(sql, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
}

function getTableName(db, tableName) {
  const sql = `SELECT name FROM sqlite_master WHERE type='table' AND name='${tableName}';`;
  return new Promise((resolve, reject) => {
    db.all(sql, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
}

function getTableInfo(db, tableName) {
  const sql = `PRAGMA table_info(${tableName});`;
  return new Promise((resolve, reject) => {
    db.all(sql, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
}

  beforeAll( async () => {
    const dbPath = path.resolve(__dirname, '..', 'lesson19.db');
    db = new sqlite3.Database(dbPath);

    scriptPath = path.resolve(__dirname, '..', 'exercise.sql');
    cleanup = path.resolve(__dirname, '..', 'cleanup.sql');
    await runScript(db, cleanup);
  });

  afterAll( async () => {
    await runScript(db, cleanup);
    db.close();
  });

  test('Should create a new table named Department with specified columns', async () => {
    await runScript(db, scriptPath);
    
    const tableName = "Department";
    const table = await getTableName(db, tableName);
    console.log(table);
    expect(table[0].name).toBe(tableName);

    const tableInfo = await getTableInfo(db, tableName);
    const expectedColumns = ['ID', 'BRANCH', 'BUDGET'];
    let containsAllColumns = true;
    tableInfo.forEach((row) => {
      if(!expectedColumns.includes(row.name))
        containsAllColumns = false;
    })
    expect(containsAllColumns).toBe(true);
  });
});
