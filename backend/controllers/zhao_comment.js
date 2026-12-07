/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * 说明：评论控制器（详情页评论）
 */
const zhao_service = require('../services/zhao_comment');
const zhao_userService = require('../services/zhao_user');

// GET /api/zhao/comment/list?content_id=&page=&size=
async function zhao_list(zhao_req, zhao_res) {
  try {
    const zhao_data = await zhao_service.zhao_listByContent(zhao_req.query.content_id, zhao_req.query);
    zhao_res.json({ code: 0, msg: '查询成功', data: { total: zhao_data.zhao_total, list: zhao_data.zhao_list } });
  } catch (zhao_e) {
    console.error('[comment/list]', zhao_e.message);
    zhao_res.json({ code: 1, msg: '评论查询失败', data: null });
  }
}

// POST /api/zhao/comment （需登录）
async function zhao_add(zhao_req, zhao_res) {
  try {
    const { content_id, content, rating } = zhao_req.body || {};
    if (!content_id || !content) {
      return zhao_res.json({ code: 1, msg: '评论内容不能为空', data: null });
    }
    const zhao_uid = zhao_req.zhao_user.id;
    const zhao_userRow = await zhao_userService.zhao_findById(zhao_uid);
    const zhao_uname = (zhao_userRow && zhao_userRow.zhao_nickname) || ('游客' + zhao_uid);
    const zhao_id = await zhao_service.zhao_add({
      zhao_content_id: content_id, zhao_user_id: zhao_uid, zhao_username: zhao_uname,
      zhao_content: content, zhao_rating: rating
    });
    zhao_res.json({ code: 0, msg: '评论发表成功，待审核通过后展示', data: { id: zhao_id } });
  } catch (zhao_e) {
    console.error('[comment/add]', zhao_e.message);
    zhao_res.json({ code: 1, msg: '评论发表失败', data: null });
  }
}

module.exports = { zhao_list, zhao_add };
