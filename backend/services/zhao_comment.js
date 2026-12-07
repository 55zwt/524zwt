/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * 说明：评论服务层（详情页评论列表 / 发表评论）
 */
const zhao_db = require('../models/zhao_db');

// 某内容的已通过评论，分页（query 键名：page / size）
async function zhao_listByContent(zhao_contentId, { page = 1, size = 10 }) {
  const zhao_offset = (Number(page) - 1) * Number(size);
  const [zhao_countRows] = await zhao_db.query(
    'SELECT COUNT(*) AS zhao_total FROM zhao_comment WHERE zhao_content_id = ? AND zhao_status = 1',
    [Number(zhao_contentId)]
  );
  const [zhao_rows] = await zhao_db.query(
    `SELECT id, zhao_username, zhao_content, zhao_rating, zhao_created_at
     FROM zhao_comment WHERE zhao_content_id = ? AND zhao_status = 1
     ORDER BY id DESC LIMIT ? OFFSET ?`,
    [Number(zhao_contentId), Number(size), zhao_offset]
  );
  return { zhao_total: zhao_countRows[0].zhao_total, zhao_list: zhao_rows };
}

// 新增评论（默认待审核状态 0）
async function zhao_add({ zhao_content_id, zhao_user_id, zhao_username, zhao_content, zhao_rating }) {
  const [zhao_ret] = await zhao_db.query(
    `INSERT INTO zhao_comment (zhao_content_id, zhao_user_id, zhao_username, zhao_content, zhao_rating, zhao_status)
     VALUES (?, ?, ?, ?, ?, 0)`,
    [Number(zhao_content_id), zhao_user_id ? Number(zhao_user_id) : null, zhao_username, zhao_content, Number(zhao_rating) || 5]
  );
  return zhao_ret.insertId;
}

module.exports = { zhao_listByContent, zhao_add };
