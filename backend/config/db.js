// config/db.js — SQLite database (no MySQL needed!)
// Uses sql.js (pure JavaScript SQLite) + saves to a local file

const fs   = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'volunteerhub.db');

let db = null; // will hold the sql.js Database instance
let SQL = null; // sql.js module

// Save DB to disk
function saveDb() {
  if (!db) return;
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

let _lastInsertId = 0;

// Run a write query (INSERT / UPDATE / DELETE / CREATE)
function run(sql, params = []) {
  db.run(sql, params);
  _lastInsertId = get('SELECT last_insert_rowid() AS id').id;
  saveDb();
}

// Get all rows for a SELECT
function all(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

// Get single row
function get(sql, params = []) {
  const rows = all(sql, params);
  return rows[0] || null;
}

// Get last inserted row id
function lastInsertRowId() {
  return _lastInsertId;
}

// Initialize DB schema + seed admin
async function initDb() {
  const initSql = require('sql.js');
  SQL = await initSql();

  // Load existing DB file if it exists, else create fresh
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
    console.log('✅ SQLite DB loaded from file:', DB_PATH);
  } else {
    db = new SQL.Database();
    console.log('✅ SQLite DB created fresh:', DB_PATH);
    createTables();
    seedData();
    saveDb();
  }
}

function createTables() {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT NOT NULL,
      email      TEXT UNIQUE NOT NULL,
      phone      TEXT,
      password   TEXT NOT NULL,
      role       TEXT DEFAULT 'volunteer',
      is_active  INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS volunteers (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id         INTEGER NOT NULL,
      dob             TEXT,
      address         TEXT,
      skills          TEXT,
      availability    TEXT DEFAULT 'flexible',
      emergency_name  TEXT,
      emergency_phone TEXT,
      status          TEXT DEFAULT 'pending',
      total_hours     INTEGER DEFAULT 0,
      created_at      TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS events (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      title          TEXT NOT NULL,
      description    TEXT,
      event_date     TEXT NOT NULL,
      start_time     TEXT,
      end_time       TEXT,
      location       TEXT,
      max_volunteers INTEGER DEFAULT 50,
      status         TEXT DEFAULT 'upcoming',
      created_by     INTEGER,
      created_at     TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (created_by) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS event_assignments (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id     INTEGER NOT NULL,
      volunteer_id INTEGER NOT NULL,
      status       TEXT DEFAULT 'assigned',
      hours_logged REAL DEFAULT 0,
      assigned_at  TEXT DEFAULT (datetime('now')),
      UNIQUE(event_id, volunteer_id),
      FOREIGN KEY (event_id)     REFERENCES events(id),
      FOREIGN KEY (volunteer_id) REFERENCES volunteers(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS donors (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      name         TEXT NOT NULL,
      email        TEXT,
      phone        TEXT,
      address      TEXT,
      is_anonymous INTEGER DEFAULT 0,
      created_at   TEXT DEFAULT (datetime('now'))
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS donations (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      donor_id       INTEGER,
      amount         REAL NOT NULL,
      payment_method TEXT NOT NULL,
      category       TEXT DEFAULT 'general',
      transaction_id TEXT,
      receipt_number TEXT UNIQUE,
      status         TEXT DEFAULT 'pending',
      notes          TEXT,
      donated_at     TEXT DEFAULT (datetime('now')),
      recorded_by    INTEGER,
      FOREIGN KEY (donor_id)    REFERENCES donors(id),
      FOREIGN KEY (recorded_by) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS notifications (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL,
      title      TEXT NOT NULL,
      message    TEXT,
      type       TEXT DEFAULT 'system',
      is_read    INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS fund_allocations (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      category      TEXT NOT NULL DEFAULT 'general',
      description   TEXT NOT NULL,
      amount        REAL NOT NULL,
      allocated_by  INTEGER,
      allocated_at  TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (allocated_by) REFERENCES users(id)
    )
  `);

  console.log('✅ All tables created');
}

function seedData() {
  const bcrypt = require('bcryptjs');
  // Admin password = "password"
  const hashed = bcrypt.hashSync('password', 10);

  db.run(`INSERT INTO users (name, email, phone, password, role) VALUES (?,?,?,?,?)`,
    ['Admin User', 'admin@volunteerhub.org', '9000000001', hashed, 'admin']);
  db.run(`INSERT INTO users (name, email, phone, password, role) VALUES (?,?,?,?,?)`,
    ['Coordinator Raj', 'coord@volunteerhub.org', '9000000002', hashed, 'coordinator']);
  db.run(`INSERT INTO users (name, email, phone, password, role) VALUES (?,?,?,?,?)`,
    ['Neha Singh', 'neha@example.com', '9876543210', hashed, 'volunteer']);

  // Volunteers
  db.run(`INSERT INTO volunteers (user_id, skills, status, total_hours) VALUES (?,?,?,?)`, [3, 'Medical', 'active', 12]);

  // Events
  db.run(`INSERT INTO events (title, description, event_date, location, max_volunteers, status, created_by) VALUES (?,?,?,?,?,?,?)`,
    ['Blood Donation Drive', 'Annual blood donation camp', '2025-06-22', 'City Hospital', 45, 'upcoming', 1]);
  db.run(`INSERT INTO events (title, description, event_date, location, max_volunteers, status, created_by) VALUES (?,?,?,?,?,?,?)`,
    ['Tree Plantation Drive', 'Plant 500 trees', '2025-06-25', 'Central Park', 80, 'upcoming', 1]);

  // Donors + Donations
  db.run(`INSERT INTO donors (name, email, phone) VALUES (?,?,?)`, ['Rajesh Kumar', 'rajesh@email.com', '9111111111']);
  db.run(`INSERT INTO donors (name, email, phone) VALUES (?,?,?)`, ['Priya Sharma', 'priya@email.com', '9222222222']);

  db.run(`INSERT INTO donations (donor_id, amount, payment_method, category, receipt_number, status, recorded_by) VALUES (?,?,?,?,?,?,?)`,
    [1, 5000, 'upi', 'medical', 'DON-001', 'confirmed', 1]);
  db.run(`INSERT INTO donations (donor_id, amount, payment_method, category, receipt_number, status, recorded_by) VALUES (?,?,?,?,?,?,?)`,
    [2, 2500, 'net_banking', 'education', 'DON-002', 'confirmed', 1]);
  db.run(`INSERT INTO donations (donor_id, amount, payment_method, category, receipt_number, status, recorded_by) VALUES (?,?,?,?,?,?,?)`,
    [1, 10000, 'cheque', 'general', 'DON-003', 'pending', 2]);

  // Fund allocations — where donated money is being used
  db.run(`INSERT INTO fund_allocations (category, description, amount, allocated_by) VALUES (?,?,?,?)`,
    ['medical', 'Purchase of first-aid kits for Blood Donation Drive', 1500, 1]);
  db.run(`INSERT INTO fund_allocations (category, description, amount, allocated_by) VALUES (?,?,?,?)`,
    ['medical', 'Ambulance service fee for health camp', 2000, 1]);
  db.run(`INSERT INTO fund_allocations (category, description, amount, allocated_by) VALUES (?,?,?,?)`,
    ['education', 'School supplies for 50 underprivileged students', 1800, 1]);
  db.run(`INSERT INTO fund_allocations (category, description, amount, allocated_by) VALUES (?,?,?,?)`,
    ['food', 'Meal packets for community food distribution', 1200, 2]);
  db.run(`INSERT INTO fund_allocations (category, description, amount, allocated_by) VALUES (?,?,?,?)`,
    ['environment', 'Saplings and gardening tools for Tree Plantation Drive', 900, 1]);

  console.log('✅ Sample data seeded');
}

module.exports = { initDb, run, all, get, lastInsertRowId, saveDb };
