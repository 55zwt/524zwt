/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * 说明：用户服务层（登录 / 注册 / 个人信息 / 我的评论）
 */
const zhao_db = require('../models/zhao_db');
const { zhao_hashPassword } = require('../middleware/zhao_auth');

// 按用户名查用户（登录用）
async function zhao_findByUsername(zhao_username) {
  const [zhao_rows] = await zhao_db.query(
    'SELECT * FROM zhao_user WHERE zhao_username = ? LIMIT 1', [zhao_username]
  );
  return zhao_rows[0] || null;
}

// 按 id 查用户公开信息
async function zhao_findById(zhao_id) {
  const [zhao_rows] = await zhao_db.query(
    'SELECT id, zhao_username, zhao_nickname, zhao_email, zhao_role, zhao_status, zhao_created_at FROM zhao_user WHERE id = ? LIMIT 1',
    [Number(zhao_id)]
  );
  return zhao_rows[0] || null;
}

// 注册（用户名唯一性校验 + 密码加密存储）
async function zhao_register({ zhao_username, zhao_password, zhao_nickname, zhao_email }) {
  const zhao_exists = await zhao_findByUsername(zhao_username);
  if (zhao_exists) return { zhao_ok: false, zhao_msg: '用户名已存在' };
  const [zhao_ret] = await zhao_db.query(
    `INSERT INTO zhao_user (zhao_username, zhao_password, zhao_nickname, zhao_email, zhao_role, zhao_status)
     VALUES (?, ?, ?, ?, 'user', 1)`,
    [zhao_username, zhao_hashPassword(zhao_password), zhao_nickname || zhao_username, zhao_email || '']
  );
  return { zhao_ok: true, zhao_id: zhao_ret.insertId };
}

// 我的评论列表
async function zhao_myComments(zhao_userId) {
  const [zhao_rows] = await zhao_db.query(
    `SELECT cm.id, cm.zhao_content_id, cm.zhao_content, cm.zhao_rating, cm.zhao_status, cm.zhao_created_at,
            ct.zhao_title AS zhao_content_title
     FROM zhao_comment cm LEFT JOIN zhao_content ct ON ct.id = cm.zhao_content_id
     WHERE cm.zhao_user_id = ? ORDER BY cm.id DESC LIMIT 20`,
    [Number(zhao_userId)]
  );
  return zhao_rows;
}

module.exports = { zhao_findByUsername, zhao_findById, zhao_register, zhao_myComments };
