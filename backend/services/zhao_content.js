/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * 说明：文旅内容服务层（列表 / 详情 / 搜索 / 浏览量 / 点赞）
 */
const zhao_db = require('../models/zhao_db');

// 分页列表：可按分类、推荐位筛选（query 键名：page / size / cat / recommend）
async function zhao_list({ page = 1, size = 9, cat = 0, recommend = 0 }) {
  const zhao_offset = (Number(page) - 1) * Number(size);
  const zhao_where = ['c.zhao_status = 1'];
  const zhao_params = [];
  if (Number(cat) > 0) {
    zhao_where.push('c.zhao_category_id = ?');
    zhao_params.push(Number(cat));
  }
  if (Number(recommend) === 1) {
    zhao_where.push('c.zhao_is_recommend = 1');
  }
  const zhao_whereSql = zhao_where.join(' AND ');
  const [zhao_countRows] = await zhao_db.query(
    `SELECT COUNT(*) AS zhao_total FROM zhao_content c WHERE ${zhao_whereSql}`, zhao_params
  );
  const [zhao_rows] = await zhao_db.query(
    `SELECT c.id, c.zhao_title, c.zhao_summary, c.zhao_image, c.zhao_author, c.zhao_views, c.zhao_likes,
            c.zhao_created_at, c.zhao_category_id, g.zhao_name AS zhao_category_name
     FROM zhao_content c LEFT JOIN zhao_category g ON g.id = c.zhao_category_id
     WHERE ${zhao_whereSql}
     ORDER BY c.id DESC LIMIT ? OFFSET ?`,
    [...zhao_params, Number(size), zhao_offset]
  );
  return { zhao_total: zhao_countRows[0].zhao_total, zhao_list: zhao_rows };
}

// 详情：按 id 查单条完整数据（详情字段多于列表字段）
async function zhao_detail(zhao_id) {
  const [zhao_rows] = await zhao_db.query(
    `SELECT c.*, g.zhao_name AS zhao_category_name
     FROM zhao_content c LEFT JOIN zhao_category g ON g.id = c.zhao_category_id
     WHERE c.id = ? AND c.zhao_status = 1 LIMIT 1`,
    [Number(zhao_id)]
  );
  return zhao_rows[0] || null;
}

// 关键词搜索（标题 / 摘要 / 正文），分页（query 键名：kw / page / size / cat）
async function zhao_search({ kw = '', page = 1, size = 9, cat = 0 }) {
  const zhao_offset = (Number(page) - 1) * Number(size);
  const zhao_where = ['c.zhao_status = 1'];
  const zhao_params = [];
  if (kw) {
    zhao_where.push('(c.zhao_title LIKE ? OR c.zhao_summary LIKE ? OR c.zhao_detail LIKE ?)');
    const zhao_like = `%${kw}%`;
    zhao_params.push(zhao_like, zhao_like, zhao_like);
  }
  if (Number(cat) > 0) {
    zhao_where.push('c.zhao_category_id = ?');
    zhao_params.push(Number(cat));
  }
  const zhao_whereSql = zhao_where.join(' AND ');
  const [zhao_countRows] = await zhao_db.query(
    `SELECT COUNT(*) AS zhao_total FROM zhao_content c WHERE ${zhao_whereSql}`, zhao_params
  );
  const [zhao_rows] = await zhao_db.query(
    `SELECT c.id, c.zhao_title, c.zhao_summary, c.zhao_image, c.zhao_views, c.zhao_likes,
            c.zhao_created_at, g.zhao_name AS zhao_category_name
     FROM zhao_content c LEFT JOIN zhao_category g ON g.id = c.zhao_category_id
     WHERE ${zhao_whereSql}
     ORDER BY c.zhao_views DESC LIMIT ? OFFSET ?`,
    [...zhao_params, Number(size), zhao_offset]
  );
  return { zhao_total: zhao_countRows[0].zhao_total, zhao_list: zhao_rows, zhao_kw: kw };
}

// 详情浏览量 +1
async function zhao_viewInc(zhao_id) {
  await zhao_db.query('UPDATE zhao_content SET zhao_views = zhao_views + 1 WHERE id = ?', [Number(zhao_id)]);
}

// 点赞 +1
async function zhao_like(zhao_id) {
  const [zhao_rows] = await zhao_db.query(
    'UPDATE zhao_content SET zhao_likes = zhao_likes + 1 WHERE id = ?', [Number(zhao_id)]
  );
  return zhao_rows.affectedRows > 0;
}

module.exports = { zhao_list, zhao_detail, zhao_search, zhao_viewInc, zhao_like };
