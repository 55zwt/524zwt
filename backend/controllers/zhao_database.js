/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-11-30 | 大模型：Tencent Hunyuan Hy
 */
const zhao_mysql = require('mysql2/promise');

async function zhao_connectDatabase(zhao_req, zhao_res) {
  const zhao_username = zhao_req.body.username;
  const zhao_password = zhao_req.body.password;

  if (!zhao_username || zhao_password === undefined || zhao_password === '') {
    return zhao_res.json({ code: 1, msg: '用户名和密码不能为空', data: {} });
  }

  let zhao_connection;
  try {
    zhao_connection = await zhao_mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: zhao_username,
      password: zhao_password,
      connectTimeout: 5000,
      allowPublicKeyRetrieval: true
    });
    await zhao_connection.query('SELECT 1');
    return zhao_res.json({ code: 0, msg: '数据库连接成功', data: {} });
  } catch (zhao_error) {
    console.error('数据库连接失败：', zhao_error);
    return zhao_res.json({ code: 1, msg: '数据库连接失败：' + zhao_error.message, data: {} });
  } finally {
    if (zhao_connection) {
      await zhao_connection.end().catch(() => {});
    }
  }
}

module.exports = { zhao_connectDatabase };
