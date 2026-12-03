/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash
 */
const zhao_mysql = require('mysql2/promise');

// 共享数据库连接池
const zhao_pool = zhao_mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'zhao_db',
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = zhao_pool;
