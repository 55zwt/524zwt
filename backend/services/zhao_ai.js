/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * 说明：AI 游览助手服务层——后端代理调用大模型 API（密钥仅存于 .env，不暴露前端）
 *       大模型额度不足 / 调用失败时，自动降级为基于数据库关键词检索的本地问答，保证功能可运行
 */
const zhao_db = require('../models/zhao_db');

// 系统提示词：限定 AI 以故宫讲解员身份回答
const zhao_systemPrompt =
  '你是“故宫文旅宣传网站”的 AI 游览助手“小佟”，一位熟悉紫禁城历史建筑的金牌讲解员。' +
  '请用亲切、专业的中文回答游客关于故宫景点、历史、门票、路线、拍照机位等问题，回答控制在 200 字以内。' +
  '如遇与故宫无关的问题，请礼貌地把话题引导回故宫游览。';

// 调用大模型（OpenAI 兼容 /chat/completions 接口）
async function zhao_callLLM(zhao_message, zhao_history) {
  const zhao_apiUrl = process.env.LLM_API_URL;
  const zhao_apiKey = process.env.LLM_API_KEY;
  const zhao_model = process.env.LLM_MODEL || 'Qwen/Qwen2.5-7B-Instruct';
  if (!zhao_apiUrl || !zhao_apiKey) throw new Error('未配置大模型接口');
  const zhao_messages = [{ role: 'system', content: zhao_systemPrompt }];
  (zhao_history || []).slice(-6).forEach(zhao_h => {
    if (zhao_h.role === 'user' || zhao_h.role === 'assistant') {
      zhao_messages.push({ role: zhao_h.role, content: String(zhao_h.content).slice(0, 500) });
    }
  });
  zhao_messages.push({ role: 'user', content: zhao_message });

  const zhao_ret = await fetch(zhao_apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${zhao_apiKey}`
    },
    body: JSON.stringify({
      model: zhao_model,
      messages: zhao_messages,
      max_tokens: 400,
      temperature: 0.7
    })
  });
  if (!zhao_ret.ok) {
    const zhao_text = await zhao_ret.text();
    throw new Error(`大模型接口返回 ${zhao_ret.status}: ${zhao_text.slice(0, 200)}`);
  }
  const zhao_json = await zhao_ret.json();
  const zhao_reply = zhao_json.choices && zhao_json.choices[0] && zhao_json.choices[0].message
    ? zhao_json.choices[0].message.content : '';
  if (!zhao_reply) throw new Error('大模型返回内容为空');
  return zhao_reply;
}

// 本地降级问答：基于数据库标题 / 摘要关键词检索，拼接推荐内容
async function zhao_fallbackAnswer(zhao_message) {
  const zhao_kw = zhao_message.replace(/[？?！!。，,.\s]/g, '');
  let zhao_rows = [];
  if (zhao_kw) {
    try {
      [zhao_rows] = await zhao_db.query(
        `SELECT zhao_title, zhao_summary FROM zhao_content
         WHERE zhao_status = 1 AND (zhao_title LIKE ? OR zhao_summary LIKE ? OR zhao_detail LIKE ?)
         ORDER BY zhao_views DESC LIMIT 3`,
        [`%${zhao_kw.slice(0, 6)}%`, `%${zhao_kw.slice(0, 6)}%`, `%${zhao_kw.slice(0, 6)}%`]
      );
    } catch (zhao_e) { /* 检索失败则返回通用话术 */ }
  }
  let zhao_reply = '您好，我是故宫游览助手小佟。当前大模型服务额度受限，我为您提供了站内智能检索结果：';
  if (zhao_rows.length) {
    zhao_reply += '\n' + zhao_rows.map(zhao_r => `【${zhao_r.zhao_title}】${zhao_r.zhao_summary}`).join('\n');
  } else {
    zhao_reply += '\n推荐您阅读《一日游经典路线：中轴精华游》《拍照机位指南》，也可在搜索页输入关键词查找感兴趣的宫殿与展览。';
  }
  return zhao_reply;
}

// 对外主函数：先真实调用大模型，失败自动降级
async function zhao_chat(zhao_message, zhao_history) {
  try {
    const zhao_reply = await zhao_callLLM(zhao_message, zhao_history);
    return { zhao_reply, zhao_fallback: false };
  } catch (zhao_e) {
    console.error('[AI] 大模型调用失败，启用本地降级问答：', zhao_e.message);
    const zhao_reply = await zhao_fallbackAnswer(zhao_message);
    return { zhao_reply, zhao_fallback: true };
  }
}

module.exports = { zhao_chat, zhao_systemPrompt };
