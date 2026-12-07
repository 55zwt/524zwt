/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * 说明：分类控制器
 */
const zhao_service = require('../services/zhao_category');

// GET /api/zhao/category/list
async function zhao_list(zhao_req, zhao_res) {
  try {
    const zhao_rows = await zhao_service.zhao_catList();
    zhao_res.json({ code: 0, msg: '查询成功', data: { list: zhao_rows } });
  } catch (zhao_e) {
    console.error('[category/list]', zhao_e.message);
    zhao_res.json({ code: 1, msg: '分类查询失败', data: null });
  }
}

module.exports = { zhao_list };
