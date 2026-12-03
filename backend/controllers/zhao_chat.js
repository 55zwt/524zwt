/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash
 */
const zhao_pool = require('../services/zhao_db');

// GET /api/chat/sessions 会话列表（含每会话消息数）
async function zhao_listSessions(zhao_req, zhao_res) {
  try {
    const [zhao_rows] = await zhao_pool.query(
      'SELECT s.id, s.zhao_name, s.zhao_created_at, COUNT(m.id) AS zhao_message_count ' +
      'FROM zhao_chat_sessions s LEFT JOIN zhao_chat_messages m ON m.zhao_session_id = s.id ' +
      'GROUP BY s.id, s.zhao_name, s.zhao_created_at ORDER BY s.id DESC'
    );
    return zhao_res.json({ code: 0, msg: '查询成功', data: { list: zhao_rows, total: zhao_rows.length } });
  } catch (zhao_error) {
    console.error('[zhao_chat] 会话列表查询失败：', zhao_error);
    return zhao_res.json({ code: 5005, msg: '查询失败：' + zhao_error.message, data: {} });
  }
}

// POST /api/chat/sessions 新建会话
async function zhao_createSession(zhao_req, zhao_res) {
  const zhao_name = zhao_req.body && zhao_req.body.name;
  if (!zhao_name || typeof zhao_name !== 'string' || !zhao_name.trim()) {
    return zhao_res.json({ code: 4007, msg: '会话名称不能为空', data: {} });
  }
  try {
    const [zhao_result] = await zhao_pool.query('INSERT INTO zhao_chat_sessions (zhao_name) VALUES (?)', [zhao_name.trim()]);
    const [zhao_rows] = await zhao_pool.query('SELECT id, zhao_name, zhao_created_at FROM zhao_chat_sessions WHERE id = ?', [zhao_result.insertId]);
    console.log('[zhao_chat] 会话已创建：', zhao_result.insertId);
    return zhao_res.json({ code: 0, msg: '会话创建成功', data: zhao_rows[0] });
  } catch (zhao_error) {
    console.error('[zhao_chat] 会话创建失败：', zhao_error);
    return zhao_res.json({ code: 5005, msg: '创建失败：' + zhao_error.message, data: {} });
  }
}

// PUT /api/chat/sessions/:id 重命名会话
async function zhao_renameSession(zhao_req, zhao_res) {
  const zhao_id = zhao_req.params.id;
  const zhao_name = zhao_req.body && zhao_req.body.name;
  if (!zhao_name || typeof zhao_name !== 'string' || !zhao_name.trim()) {
    return zhao_res.json({ code: 4007, msg: '会话名称不能为空', data: {} });
  }
  try {
    const [zhao_rows] = await zhao_pool.query('SELECT id FROM zhao_chat_sessions WHERE id = ?', [zhao_id]);
    if (zhao_rows.length === 0) {
      return zhao_res.json({ code: 4004, msg: '会话不存在', data: {} });
    }
    await zhao_pool.query('UPDATE zhao_chat_sessions SET zhao_name = ? WHERE id = ?', [zhao_name.trim(), zhao_id]);
    console.log('[zhao_chat] 会话已重命名：', zhao_id);
    return zhao_res.json({ code: 0, msg: '重命名成功', data: { id: Number(zhao_id), zhao_name: zhao_name.trim() } });
  } catch (zhao_error) {
    console.error('[zhao_chat] 会话重命名失败：', zhao_error);
    return zhao_res.json({ code: 5005, msg: '重命名失败：' + zhao_error.message, data: {} });
  }
}

// DELETE /api/chat/sessions/:id 删除会话及其消息
async function zhao_deleteSession(zhao_req, zhao_res) {
  const zhao_id = zhao_req.params.id;
  try {
    const [zhao_rows] = await zhao_pool.query('SELECT id FROM zhao_chat_sessions WHERE id = ?', [zhao_id]);
    if (zhao_rows.length === 0) {
      return zhao_res.json({ code: 4004, msg: '会话不存在', data: {} });
    }
    await zhao_pool.query('DELETE FROM zhao_chat_messages WHERE zhao_session_id = ?', [zhao_id]);
    await zhao_pool.query('DELETE FROM zhao_chat_sessions WHERE id = ?', [zhao_id]);
    console.log('[zhao_chat] 会话已删除：', zhao_id);
    return zhao_res.json({ code: 0, msg: '会话删除成功', data: { id: Number(zhao_id) } });
  } catch (zhao_error) {
    console.error('[zhao_chat] 会话删除失败：', zhao_error);
    return zhao_res.json({ code: 5005, msg: '删除失败：' + zhao_error.message, data: {} });
  }
}

// GET /api/chat/sessions/:id/messages 历史消息（含 sources）
async function zhao_listMessages(zhao_req, zhao_res) {
  const zhao_id = zhao_req.params.id;
  try {
    const [zhao_sessionRows] = await zhao_pool.query('SELECT id FROM zhao_chat_sessions WHERE id = ?', [zhao_id]);
    if (zhao_sessionRows.length === 0) {
      return zhao_res.json({ code: 4004, msg: '会话不存在', data: {} });
    }
    const [zhao_rows] = await zhao_pool.query(
      'SELECT id, zhao_session_id, zhao_role, zhao_content, zhao_sources, zhao_created_at ' +
      'FROM zhao_chat_messages WHERE zhao_session_id = ? ORDER BY id ASC',
      [zhao_id]
    );
    const zhao_messages = zhao_rows.map((zhao_row) => {
      let zhao_sources = null;
      if (zhao_row.zhao_sources) {
        try {
          zhao_sources = typeof zhao_row.zhao_sources === 'string' ? JSON.parse(zhao_row.zhao_sources) : zhao_row.zhao_sources;
        } catch (zhao_err) {
          zhao_sources = null;
        }
      }
      return Object.assign({}, zhao_row, { zhao_sources });
    });
    return zhao_res.json({ code: 0, msg: '查询成功', data: { list: zhao_messages, total: zhao_messages.length } });
  } catch (zhao_error) {
    console.error('[zhao_chat] 历史消息查询失败：', zhao_error);
    return zhao_res.json({ code: 5005, msg: '查询失败：' + zhao_error.message, data: {} });
  }
}

module.exports = { zhao_listSessions, zhao_createSession, zhao_renameSession, zhao_deleteSession, zhao_listMessages };
