/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * 说明：栏目分类服务层
 */
const zhao_db = require('../models/zhao_db');

// 全部启用分类（前台导航 / 列表筛选）
async function zhao_catList() {
  const [zhao_rows] = await zhao_db.query(
    'SELECT id, zhao_name, zhao_code, zhao_desc FROM zhao_category WHERE zhao_status = 1 ORDER BY zhao_sort ASC, id ASC'
  );
  return zhao_rows;
}

module.exports = { zhao_catList };
