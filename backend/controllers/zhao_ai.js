/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * 说明：AI 游览助手控制器
 */
const zhao_service = require('../services/zhao_ai');

// POST /api/zhao/ai/chat { message, history:[{role,content}] }
async function zhao_chat(zhao_req, zhao_res) {
  try {
    const zhao_message = String((zhao_req.body || {}).message || '').trim();
    if (!zhao_message) return zhao_res.json({ code: 1, msg: '请输入您的问题', data: null });
    const zhao_ret = await zhao_service.zhao_chat(zhao_message, (zhao_req.body || {}).history || []);
    zhao_res.json({
      code: 0, msg: zhao_ret.zhao_fallback ? '已返回站内智能检索结果' : 'AI 回答成功',
      data: { reply: zhao_ret.zhao_reply, fallback: zhao_ret.zhao_fallback }
    });
  } catch (zhao_e) {
    console.error('[ai/chat]', zhao_e.message);
    zhao_res.json({ code: 1, msg: 'AI 助手暂时不可用，请稍后再试', data: null });
  }
}

module.exports = { zhao_chat };
