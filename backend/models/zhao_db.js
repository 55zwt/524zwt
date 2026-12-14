/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-14 | 大模型：GLM-5.3-Flash
 * 说明：数据访问层（双模式）
 *       1) MySQL 模式（默认）：连接 .env 配置的 MySQL，行为与原版完全一致；
 *       2) 演示降级模式：MySQL 不可用（未配置 / 连接失败）时，自动切换到
 *          sql.js 内存数据库并加载 backend/data/zhao_seed.js 种子数据，
 *          保证网站在任何环境下都能运行（如公网部署演示）。
 *       对上层 services 透明：统一导出 query(sql, params)，
 *       SELECT 返回 [rows, fields]，写入返回 [{affectedRows, insertId}, fields]。
 */
const zhao_mysql = require('mysql2/promise');

// —— 演示降级模式：sql.js 内存库 —— //
let zhao_mem = null; // { db, datetimes: {table: Set<col>}, seq: {table: n} }

function zhao_translateMysql(zhao_sql) {
  // DATE_SUB(CURDATE(), INTERVAL n DAY) → date('now','localtime','-n day')
  return zhao_sql.replace(
    /DATE_SUB\s*\(\s*CURDATE\s*\(\s*\)\s*,\s*INTERVAL\s+(\d+)\s+DAY\s*\)/gi,
    (zhao_m, zhao_n) => `date('now','localtime','-${Number(zhao_n)} day')`
  );
}

function zhao_fmtDate(zhao_d) {
  const zhao_p = n => String(n).padStart(2, '0');
  return `${zhao_d.getFullYear()}-${zhao_p(zhao_d.getMonth() + 1)}-${zhao_p(zhao_d.getDate())} ` +
    `${zhao_p(zhao_d.getHours())}:${zhao_p(zhao_d.getMinutes())}:${zhao_p(zhao_d.getSeconds())}`;
}

function zhao_toDate(zhao_v) {
  // 'YYYY-MM-DD HH:MM:SS' → 本地时区 Date（与 mysql2 行为一致）
  return new Date(String(zhao_v).replace(' ', 'T'));
}

async function zhao_initMemory() {
  const zhao_initSqlJs = require('sql.js');
  const zhao_path = require('path');
  const zhao_SQL = await zhao_initSqlJs({
    locateFile: f => zhao_path.join(zhao_path.dirname(require.resolve('sql.js')), f)
  });
  const zhao_seed = require('../data/zhao_seed');
  const zhao_db = new zhao_SQL.Database();
  zhao_seed.zhao_schema.forEach(zhao_s => zhao_db.run(zhao_s));
  const zhao_datetimes = {};
  zhao_seed.zhao_tables.forEach(zhao_t => {
    const zhao_rows = zhao_seed.zhao_rows[zhao_t] || [];
    if (!zhao_rows.length) { zhao_datetimes[zhao_t] = new Set(); return; }
    const zhao_cols = zhao_rows[0];
    zhao_datetimes[zhao_t] = new Set(zhao_cols.filter(zhao_c => /_at$/.test(zhao_c)));
    for (let zhao_i = 0; zhao_i < zhao_rows.length; zhao_i += 2) {
      const zhao_c = zhao_rows[zhao_i], zhao_v = zhao_rows[zhao_i + 1];
      zhao_db.run(`INSERT INTO ${zhao_t} (${zhao_c.join(',')}) VALUES (${zhao_v.map(() => '?').join(',')})`, zhao_v);
    }
  });
  zhao_mem = { db: zhao_db, datetimes: zhao_datetimes };
  console.log('[db] MySQL 不可用，已启用内置演示数据模式（sql.js 内存库，含种子数据）');
}

function zhao_memDatetimeCols(zhao_sql) {
  const zhao_m = zhao_sql.match(/(?:FROM|INTO|UPDATE)\s+(zhao_\w+)/i);
  if (!zhao_m) return new Set();
  return zhao_mem.datetimes[zhao_m[1].toLowerCase()] || new Set();
}

function zhao_memRun(zhao_sql, zhao_params) {
  const zhao_sqlText = zhao_translateMysql(zhao_sql);
  const zhao_dtCols = zhao_memDatetimeCols(zhao_sqlText);
  const zhao_bind = (zhao_params || []).map(zhao_v =>
    zhao_v instanceof Date ? zhao_fmtDate(zhao_v) : (zhao_v === undefined ? null : zhao_v)
  );
  const zhao_isWrite = /^\s*(INSERT|UPDATE|DELETE|REPLACE)/i.test(zhao_sqlText);
  try {
    if (zhao_isWrite) {
      zhao_mem.db.run(zhao_sqlText, zhao_bind);
      const zhao_id = zhao_mem.db.exec('SELECT last_insert_rowid() AS id')[0].values[0][0];
      const zhao_changes = zhao_mem.db.exec('SELECT changes() AS c')[0].values[0][0];
      return [{ affectedRows: zhao_changes, insertId: zhao_id }, undefined];
    }
    const zhao_stmt = zhao_mem.db.prepare(zhao_sqlText);
    zhao_stmt.bind(zhao_bind);
    const zhao_cols = zhao_stmt.getColumnNames();
    const zhao_rows = [];
    while (zhao_stmt.step()) {
      const zhao_vals = zhao_stmt.get();
      const zhao_row = {};
      zhao_cols.forEach((zhao_c, zhao_i) => {
        zhao_row[zhao_c] = zhao_dtCols.has(zhao_c) && zhao_vals[zhao_i] ? zhao_toDate(zhao_vals[zhao_i]) : zhao_vals[zhao_i];
      });
      zhao_rows.push(zhao_row);
    }
    zhao_stmt.free();
    return [zhao_rows, zhao_cols.map(zhao_c => ({ name: zhao_c }))];
  } catch (zhao_e) {
    // 统一错误文案：唯一键冲突与 MySQL 提示一致
    if (/UNIQUE constraint failed: (\S+)\.zhao_username/.test(zhao_e.message)) {
      throw new Error("Duplicate entry '' for key 'zhao_username'");
    }
    throw zhao_e;
  }
}

// —— MySQL 模式：连接池 + 启动探测 —— //
const zhao_pool = zhao_mysql.createPool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10
});

let zhao_mode = 'probing'; // probing | mysql | memory

async function zhao_probe() {
  try {
    const zhao_pending = zhao_pool.query('SELECT 1 AS ok');
    zhao_pending.catch(() => {}); // 超时后放弃该查询，避免未捕获 rejection
    const zhao_rows = await Promise.race([
      zhao_pending,
      new Promise((_, zhao_rej) => setTimeout(() => zhao_rej(new Error('probe timeout')), 3000))
    ]);
    if (zhao_rows && zhao_rows.length) { zhao_mode = 'mysql'; console.log('[db] MySQL 连接成功，使用 MySQL 模式'); return; }
    throw new Error('probe empty');
  } catch (zhao_e) {
    await zhao_initMemory();
    zhao_mode = 'memory';
  }
}
zhao_probe();

// 统一查询入口：services 无感知
async function zhao_query(zhao_sql, zhao_params) {
  if (zhao_mode === 'memory') return zhao_memRun(zhao_sql, zhao_params);
  if (zhao_mode === 'mysql') return zhao_pool.query(zhao_sql, zhao_params);
  // 探测未完成：先等探测结束再执行（避免启动瞬间的竞态）
  await new Promise(zhao_r => {
    const zhao_t = setInterval(() => { if (zhao_mode !== 'probing') { clearInterval(zhao_t); zhao_r(); } }, 20);
  });
  return zhao_mode === 'memory' ? zhao_memRun(zhao_sql, zhao_params) : zhao_pool.query(zhao_sql, zhao_params);
}

module.exports = { query: zhao_query };
