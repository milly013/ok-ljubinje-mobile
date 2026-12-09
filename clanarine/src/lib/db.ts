import type { SQLiteDatabase } from 'expo-sqlite';

export type Member = { id: number; firstName: string; lastName: string; year: number; category: string; active: number };
export type Payment = { id: number; memberId: number; month: string; amount: number; paidAt: string; memberName?: string };
export type Training = { id: number; category: string; startsAt: string; note: string; attended?: number; absent?: number };
export type Attendance = { memberId: number; firstName: string; lastName: string; year: number; status?: 'present' | 'absent' };

export async function initializeDatabase(db: SQLiteDatabase) {
  await db.execAsync(`PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS members (id INTEGER PRIMARY KEY AUTOINCREMENT, firstName TEXT NOT NULL, lastName TEXT NOT NULL, year INTEGER NOT NULL, category TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1);
    CREATE TABLE IF NOT EXISTS payments (id INTEGER PRIMARY KEY AUTOINCREMENT, memberId INTEGER NOT NULL, month TEXT NOT NULL, amount REAL NOT NULL, paidAt TEXT NOT NULL, UNIQUE(memberId, month), FOREIGN KEY(memberId) REFERENCES members(id));
    CREATE TABLE IF NOT EXISTS trainings (id INTEGER PRIMARY KEY AUTOINCREMENT, category TEXT NOT NULL CHECK(category IN ('Seniori','Seniorke')), startsAt TEXT NOT NULL, note TEXT NOT NULL DEFAULT '');
    CREATE TABLE IF NOT EXISTS attendance (trainingId INTEGER NOT NULL, memberId INTEGER NOT NULL, status TEXT NOT NULL CHECK(status IN ('present','absent')), PRIMARY KEY(trainingId, memberId), FOREIGN KEY(trainingId) REFERENCES trainings(id) ON DELETE CASCADE, FOREIGN KEY(memberId) REFERENCES members(id) ON DELETE CASCADE);`);
}

export const monthKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
export const monthName = (key: string) => new Date(Number(key.slice(0, 4)), Number(key.slice(5, 7)) - 1, 1).toLocaleDateString('bs-BA', { month: 'long', year: 'numeric' });
export const money = (value: number) => `${new Intl.NumberFormat('bs-BA', { maximumFractionDigits: 0 }).format(value)} KM`;
export const todayKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export async function getMembers(db: SQLiteDatabase) {
  return db.getAllAsync<Member>('SELECT * FROM members ORDER BY active DESC, lastName COLLATE NOCASE, firstName COLLATE NOCASE');
}
export async function getPayments(db: SQLiteDatabase, month?: string) {
  const sql = `SELECT p.*, m.firstName || ' ' || m.lastName AS memberName FROM payments p JOIN members m ON m.id = p.memberId ${month ? 'WHERE p.month = ?' : ''} ORDER BY p.paidAt DESC`;
  return month ? db.getAllAsync<Payment>(sql, month) : db.getAllAsync<Payment>(sql);
}

export async function getTrainings(db: SQLiteDatabase) {
  return db.getAllAsync<Training>(`SELECT t.*, SUM(CASE WHEN a.status='present' THEN 1 ELSE 0 END) AS attended,
    SUM(CASE WHEN a.status='absent' THEN 1 ELSE 0 END) AS absent
    FROM trainings t LEFT JOIN attendance a ON a.trainingId=t.id
    GROUP BY t.id ORDER BY t.startsAt DESC, t.id DESC`);
}

export async function getAttendance(db: SQLiteDatabase, trainingId: number) {
  return db.getAllAsync<Attendance>(`SELECT m.id AS memberId, m.firstName, m.lastName, m.year, a.status
    FROM members m LEFT JOIN attendance a ON a.memberId=m.id AND a.trainingId=?
    WHERE m.active=1 AND m.category=(SELECT category FROM trainings WHERE id=?)
    ORDER BY m.lastName COLLATE NOCASE, m.firstName COLLATE NOCASE`, trainingId, trainingId);
}
