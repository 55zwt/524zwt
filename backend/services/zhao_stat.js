/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * 说明：仪表盘统计服务（全部数据来自数据库真实统计，供 ECharts 使用）
 */
const zhao_db = require('../models/zhao_db');

async function zhao_overview() {
  // 总量统计
  const [zhao_counts] = await zhao_db.query(
    `SELECT (SELECT COUNT(*) FROM zhao_content) AS zhao_content_total,
            (SELECT COUNT(*) FROM zhao_category) AS zhao_category_total,
            (SELECT COUNT(*) FROM zhao_user) AS zhao_user_total,
            (SELECT COUNT(*) FROM zhao_comment) AS zhao_comment_total,
            (SELECT SUM(zhao_views) FROM zhao_content) AS zhao_view_total`
  );
  // 各分类内容数量（柱状图）
  const [zhao_byCat] = await zhao_db.query(
    `SELECT g.zhao_name, COUNT(c.id) AS zhao_count
     FROM zhao_category g LEFT JOIN zhao_content c ON c.zhao_category_id = g.id
     GROUP BY g.id, g.zhao_name ORDER BY g.zhao_sort ASC`
  );
  // 近 7 天新增内容（折线图）
  const [zhao_last7] = await zhao_db.query(
    `SELECT DATE(zhao_created_at) AS zhao_date, COUNT(*) AS zhao_count
     FROM zhao_content WHERE zhao_created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
     GROUP BY DATE(zhao_created_at)`
  );
  const zhao_dateMap = {};
  zhao_last7.forEach(zhao_r => {
    zhao_dateMap[zhao_r.zhao_date.toISOString().slice(0, 10)] = zhao_r.zhao_count;
  });
  const zhao_days = [];
  for (let zhao_i = 6; zhao_i >= 0; zhao_i--) {
    const zhao_d = new Date(Date.now() - zhao_i * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    zhao_days.push({ zhao_date: zhao_d, zhao_count: zhao_dateMap[zhao_d] || 0 });
  }
  // 浏览量 TOP5（柱状图）
  const [zhao_top] = await zhao_db.query(
    `SELECT zhao_title, zhao_views FROM zhao_content ORDER BY zhao_views DESC LIMIT 5`
  );
  // 评论评分分布（饼图）
  const [zhao_rating] = await zhao_db.query(
    `SELECT zhao_rating, COUNT(*) AS zhao_count FROM zhao_comment GROUP BY zhao_rating ORDER BY zhao_rating ASC`
  );
  // 用户角色分布（饼图）
  const [zhao_roles] = await zhao_db.query(
    `SELECT zhao_role, COUNT(*) AS zhao_count FROM zhao_user GROUP BY zhao_role`
  );
  return {
    zhao_counts: zhao_counts[0],
    zhao_byCategory: zhao_byCat,
    zhao_last7Days: zhao_days,
    zhao_topViews: zhao_top,
    zhao_ratingDist: zhao_rating,
    zhao_roleDist: zhao_roles
  };
}

module.exports = { zhao_overview };
