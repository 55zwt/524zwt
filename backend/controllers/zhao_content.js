/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * 说明：文旅内容控制器（列表 / 详情 / 搜索 / 点赞）
 */
const zhao_service = require('../services/zhao_content');

// GET /api/zhao/content/list?page=&size=&cat=&recommend=
async function zhao_list(zhao_req, zhao_res) {
  try {
    const zhao_data = await zhao_service.zhao_list(zhao_req.query);
    zhao_res.json({ code: 0, msg: '查询成功', data: { total: zhao_data.zhao_total, list: zhao_data.zhao_list } });
  } catch (zhao_e) {
    console.error('[content/list]', zhao_e.message);
    zhao_res.json({ code: 1, msg: '列表查询失败', data: null });
  }
}

// GET /api/zhao/content/detail?id=
async function zhao_detail(zhao_req, zhao_res) {
  try {
    const zhao_row = await zhao_service.zhao_detail(zhao_req.query.id);
    if (!zhao_row) return zhao_res.json({ code: 1, msg: '内容不存在或已下架', data: null });
    zhao_service.zhao_viewInc(zhao_row.id).catch(() => {}); // 浏览量 +1（不阻塞响应）
    zhao_res.json({ code: 0, msg: '查询成功', data: zhao_row });
  } catch (zhao_e) {
    console.error('[content/detail]', zhao_e.message);
    zhao_res.json({ code: 1, msg: '详情查询失败', data: null });
  }
}

// GET /api/zhao/content/search?kw=&page=&size=&cat=
async function zhao_search(zhao_req, zhao_res) {
  try {
    const zhao_data = await zhao_service.zhao_search(zhao_req.query);
    zhao_res.json({ code: 0, msg: '搜索成功', data: { total: zhao_data.zhao_total, list: zhao_data.zhao_list, kw: zhao_req.query.kw || '' } });
  } catch (zhao_e) {
    console.error('[content/search]', zhao_e.message);
    zhao_res.json({ code: 1, msg: '搜索失败', data: null });
  }
}

// POST /api/zhao/content/like/:id （需登录）
async function zhao_like(zhao_req, zhao_res) {
  try {
    const zhao_ok = await zhao_service.zhao_like(zhao_req.params.id);
    zhao_res.json(zhao_ok
      ? { code: 0, msg: '点赞成功', data: null }
      : { code: 1, msg: '内容不存在', data: null });
  } catch (zhao_e) {
    console.error('[content/like]', zhao_e.message);
    zhao_res.json({ code: 1, msg: '点赞失败', data: null });
  }
}

module.exports = { zhao_list, zhao_detail, zhao_search, zhao_like };
