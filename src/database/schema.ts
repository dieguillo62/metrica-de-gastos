// ============================================================
// SCHEMA SQLite — MÉTRICA DE GASTOS
// AGENTE 1 — Arquitecto de Datos
// ============================================================

export const CREATE_TABLES_SQL = `
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS expenses (
    id          TEXT    PRIMARY KEY NOT NULL,
    amount      REAL    NOT NULL CHECK(amount > 0),
    category    TEXT    NOT NULL,
    description TEXT    NOT NULL DEFAULT '',
    date        TEXT    NOT NULL,
    created_at  TEXT    NOT NULL,
    updated_at  TEXT    NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_expenses_date
    ON expenses(date DESC);

  CREATE INDEX IF NOT EXISTS idx_expenses_category
    ON expenses(category);

  CREATE INDEX IF NOT EXISTS idx_expenses_date_category
    ON expenses(date DESC, category);
`;

// Queries centralizadas — evita SQL disperso en la app
export const QUERIES = {
  // CRUD
  INSERT_EXPENSE: `
    INSERT INTO expenses (id, amount, category, description, date, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `,
  UPDATE_EXPENSE: `
    UPDATE expenses
    SET amount = ?, category = ?, description = ?, date = ?, updated_at = ?
    WHERE id = ?
  `,
  DELETE_EXPENSE: `DELETE FROM expenses WHERE id = ?`,
  SELECT_BY_ID:   `SELECT * FROM expenses WHERE id = ?`,

  // Listados
  SELECT_ALL: `
    SELECT * FROM expenses
    ORDER BY date DESC, created_at DESC
  `,
  SELECT_BY_MONTH: `
    SELECT * FROM expenses
    WHERE strftime('%Y-%m', date) = ?
    ORDER BY date DESC, created_at DESC
  `,
  SELECT_BY_RANGE: `
    SELECT * FROM expenses
    WHERE date BETWEEN ? AND ?
    ORDER BY date DESC
  `,

  // Métricas agregadas
  TOTAL_BY_MONTH: `
    SELECT
      strftime('%Y-%m', date) AS month,
      SUM(amount)             AS total,
      COUNT(*)                AS count,
      AVG(amount)             AS avg_amount
    FROM expenses
    WHERE strftime('%Y-%m', date) = ?
  `,
  TOTAL_BY_CATEGORY_MONTH: `
    SELECT
      category,
      SUM(amount) AS total,
      COUNT(*)    AS count
    FROM expenses
    WHERE strftime('%Y-%m', date) = ?
    GROUP BY category
    ORDER BY total DESC
  `,
  DAILY_TOTALS_BY_MONTH: `
    SELECT
      date,
      SUM(amount) AS total,
      COUNT(*)    AS count
    FROM expenses
    WHERE strftime('%Y-%m', date) = ?
    GROUP BY date
    ORDER BY date ASC
  `,
  LAST_12_MONTHS_TOTALS: `
    SELECT
      strftime('%Y-%m', date) AS month,
      SUM(amount)             AS total,
      COUNT(*)                AS count
    FROM expenses
    WHERE date >= date('now', '-12 months')
    GROUP BY month
    ORDER BY month ASC
  `,
  WEEK_TOTAL: `
    SELECT COALESCE(SUM(amount), 0) AS total
    FROM expenses
    WHERE date BETWEEN ? AND ?
  `,
};
