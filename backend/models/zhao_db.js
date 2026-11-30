/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-11-30 | 大模型：Tencent Hunyuan Hy
 */
const zhao_mysql = require('mysql2/promise');

const zhao_pool = zhao_mysql.createPool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10
});

module.exports = zhao_pool;
