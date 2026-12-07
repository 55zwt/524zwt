/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * 说明：后台管理控制器（4 实体通用 CRUD + 仪表盘统计）
 */
const zhao_adminService = require('../services/zhao_admin');
const zhao_statService = require('../services/zhao_stat');

// GET /api/zhao/admin/:entity/list?page=&size=&kw=
async function zhao_list(zhao_req, zhao_res) {
  try {
    const zhao_data = await zhao_adminService.zhao_adminList(zhao_req.params.entity, zhao_req.query);
    if (!zhao_data) return zhao_res.json({ code: 1, msg: '未知实体', data: null });
    zhao_res.json({ code: 0, msg: '查询成功', data: { total: zhao_data.zhao_total, list: zhao_data.zhao_list } });
  } catch (zhao_e) {
    console.error('[admin/list]', zhao_e.message);
    zhao_res.json({ code: 1, msg: '后台列表查询失败', data: null });
  }
}

// POST /api/zhao/admin/:entity
async function zhao_add(zhao_req, zhao_res) {
  try {
    const zhao_ret = await zhao_adminService.zhao_adminAdd(zhao_req.params.entity, zhao_req.body || {});
    zhao_res.json(zhao_ret.zhao_ok
      ? { code: 0, msg: '新增成功', data: { id: zhao_ret.zhao_id } }
      : { code: 1, msg: zhao_ret.zhao_msg, data: null });
  } catch (zhao_e) {
    console.error('[admin/add]', zhao_e.message);
    zhao_res.json({ code: 1, msg: '新增失败', data: null });
  }
}

// PUT /api/zhao/admin/:entity/:id
async function zhao_update(zhao_req, zhao_res) {
  try {
    const zhao_ret = await zhao_adminService.zhao_adminUpdate(zhao_req.params.entity, zhao_req.params.id, zhao_req.body || {});
    zhao_res.json(zhao_ret.zhao_ok
      ? { code: 0, msg: '修改成功', data: null }
      : { code: 1, msg: zhao_ret.zhao_msg, data: null });
  } catch (zhao_e) {
    console.error('[admin/update]', zhao_e.message);
    zhao_res.json({ code: 1, msg: '修改失败', data: null });
  }
}

// DELETE /api/zhao/admin/:entity/:id
async function zhao_del(zhao_req, zhao_res) {
  try {
    const zhao_ret = await zhao_adminService.zhao_adminDelete(zhao_req.params.entity, zhao_req.params.id);
    zhao_res.json(zhao_ret.zhao_ok
      ? { code: 0, msg: '删除成功', data: { removed: zhao_ret.zhao_removed } }
      : { code: 1, msg: zhao_ret.zhao_msg, data: null });
  } catch (zhao_e) {
    console.error('[admin/delete]', zhao_e.message);
    zhao_res.json({ code: 1, msg: '删除失败', data: null });
  }
}

// GET /api/zhao/admin/stat/overview （仪表盘图表数据，全部来自真实统计）
async function zhao_stat(zhao_req, zhao_res) {
  try {
    const zhao_data = await zhao_statService.zhao_overview();
    zhao_res.json({ code: 0, msg: '统计成功', data: zhao_data });
  } catch (zhao_e) {
    console.error('[admin/stat]', zhao_e.message);
    zhao_res.json({ code: 1, msg: '统计数据查询失败', data: null });
  }
}

module.exports = { zhao_list, zhao_add, zhao_update, zhao_del, zhao_stat };
