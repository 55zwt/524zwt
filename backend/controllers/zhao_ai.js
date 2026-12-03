/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash
 */
const zhao_pool = require('../services/zhao_db');
const zhao_llm = require('../services/zhao_llm');

// 讲解员 system prompt（初稿全文另见 backend/zhao_system_prompt.md）
function zhao_buildSystemPrompt(zhao_chunks) {
  const zhao_fragmentText = zhao_chunks
    .map((zhao_item) => '片段' + (zhao_item.chunkIndex + 1) + '（来源：' + zhao_item.filename + '）：' + zhao_item.content)
    .join('\n\n');
  return '你是故宫文旅讲解员"小赵"，负责为游客解答关于故宫的各类问题。\n' +
    '【任务】严格依据下面提供的知识库片段回答游客的问题，用亲切、通俗的口吻讲解。\n' +
    '【约束】只依据片段内容作答，禁止编造片段之外的史实与数据；若片段与问题无关或不足以回答，请礼貌拒答并引导游客换个问题。\n' +
    '【输出格式】先输出回答正文，再单独一行输出"【参考来源】"，逐条列出引用的片段，格式如"【参考来源】文档名·片段N"。\n' +
    '【拒答话术】抱歉，我还没有学习到相关知识。您可以问我关于故宫历史、建筑、展品、参观须知等方面的问题。\n\n' +
    '【知识库片段】\n' + zhao_fragmentText;
}

// POST /api/ai/chat 纯对话补全代理
async function zhao_chat(zhao_req, zhao_res) {
  const zhao_messages = zhao_req.body && zhao_req.body.messages;
  if (!Array.isArray(zhao_messages) || zhao_messages.length === 0) {
    return zhao_res.json({ code: 4002, msg: 'messages 不能为空', data: {} });
  }
  try {
    const zhao_reply = await zhao_llm.zhao_chatCompletion(zhao_messages);
    console.log('[zhao_ai] chat 成功：', zhao_reply);
    return zhao_res.json({ code: 0, msg: '对话成功', data: zhao_reply });
  } catch (zhao_error) {
    console.error('[zhao_ai] chat 失败：', zhao_error);
    return zhao_res.json({ code: 5001, msg: 'LLM 调用失败：' + zhao_error.message, data: {} });
  }
}

// POST /api/ai/kb-query RAG 知识库问答
async function zhao_kbQuery(zhao_req, zhao_res) {
  const zhao_question = zhao_req.body && zhao_req.body.question;
  let zhao_sessionId = zhao_req.body && zhao_req.body.sessionId;
  if (!zhao_question || typeof zhao_question !== 'string' || !zhao_question.trim()) {
    return zhao_res.json({ code: 4003, msg: 'question 不能为空', data: {} });
  }

  try {
    // 1. 会话：为空则自动建会话
    if (!zhao_sessionId) {
      const zhao_now = new Date();
      const zhao_pad = (zhao_n) => String(zhao_n).padStart(2, '0');
      const zhao_stamp = '' + zhao_now.getFullYear() + zhao_pad(zhao_now.getMonth() + 1) + zhao_pad(zhao_now.getDate()) +
        zhao_pad(zhao_now.getHours()) + zhao_pad(zhao_now.getMinutes()) + zhao_pad(zhao_now.getSeconds());
      const zhao_name = '问答-' + zhao_stamp;
      const [zhao_result] = await zhao_pool.query(
        'INSERT INTO zhao_chat_sessions (zhao_name) VALUES (?)',
        [zhao_name]
      );
      zhao_sessionId = zhao_result.insertId;
    } else {
      const [zhao_rows] = await zhao_pool.query('SELECT id FROM zhao_chat_sessions WHERE id = ?', [zhao_sessionId]);
      if (zhao_rows.length === 0) {
        return zhao_res.json({ code: 4004, msg: '会话不存在', data: {} });
      }
    }

    // 2. 问题向量化（内部失败时自动使用本地兜底向量）
    // 注意：zhao_embed 返回向量数组，取第 0 个即为问题向量
    const zhao_questionVectors = await zhao_llm.zhao_embed([zhao_question.trim()]);
    const zhao_questionVector = zhao_questionVectors[0];

    // 3. 取全部片段并计算余弦相似度，取 Top-3
    const [zhao_chunks] = await zhao_pool.query(
      'SELECT c.id, c.zhao_document_id, c.zhao_chunk_index, c.zhao_content, c.zhao_embedding, d.zhao_filename ' +
      'FROM zhao_kb_chunks c JOIN zhao_kb_documents d ON c.zhao_document_id = d.id'
    );
    const zhao_scored = zhao_chunks.map((zhao_row) => {
      let zhao_vec = [];
      try {
        zhao_vec = typeof zhao_row.zhao_embedding === 'string' ? JSON.parse(zhao_row.zhao_embedding) : zhao_row.zhao_embedding;
      } catch (zhao_err) {
        zhao_vec = [];
      }
      return Object.assign({}, zhao_row, { zhao_score: zhao_llm.zhao_cosine(zhao_questionVector, zhao_vec) });
    }).sort((zhao_a, zhao_b) => zhao_b.zhao_score - zhao_a.zhao_score).slice(0, 3);
    console.log('[zhao_ai] Top-3 片段：', zhao_scored.map((zhao_row) => ({
      documentId: zhao_row.zhao_document_id, filename: zhao_row.zhao_filename,
      chunkIndex: zhao_row.zhao_chunk_index, score: Number(zhao_row.zhao_score.toFixed(4))
    })));

    const zhao_sources = zhao_scored.map((zhao_row, zhao_i) => ({
      documentId: zhao_row.zhao_document_id,
      filename: zhao_row.zhao_filename,
      chunkIndex: zhao_row.zhao_chunk_index,
      excerpt: String(zhao_row.zhao_content || '').slice(0, 80),
      content: String(zhao_row.zhao_content || ''),
      zhao_rank: zhao_i
    }));

    // 4. 组装 system 提示词并调用 LLM
    let zhao_answer = '';
    let zhao_msg = '问答成功';
    try {
      const zhao_systemPrompt = zhao_buildSystemPrompt(zhao_sources);
      zhao_answer = await zhao_llm.zhao_chatCompletion([
        { role: 'system', content: zhao_systemPrompt },
        { role: 'user', content: zhao_question.trim() }
      ]);
    } catch (zhao_error) {
      // LLM 不可用（如 402 余额不足）时兜底：返回知识库原文检索结果，保证链路可演示
      console.error('[zhao_ai] kb-query LLM 调用失败，使用检索兜底：', zhao_error);
      zhao_msg = 'LLM 暂不可用（' + zhao_error.message + '），已返回知识库检索结果';
      if (zhao_scored.length > 0) {
        zhao_answer = '抱歉，AI 讲解服务暂时不可用。根据知识库检索结果，与您问题最相关的内容如下：\n\n' +
          zhao_scored.map((zhao_row, zhao_i) =>
            '【参考来源】' + zhao_row.zhao_filename + '·片段' + (zhao_row.zhao_chunk_index + 1) + '\n' + zhao_row.zhao_content
          ).join('\n\n');
      } else {
        zhao_answer = '抱歉，我还没有学习到相关知识。您可以问我关于故宫历史、建筑、展品、参观须知等方面的问题。';
      }
    }

    // 5. 消息落库（sources 仅保留对外字段）
    const zhao_sourcesSaved = zhao_sources.map((zhao_item) => ({
      documentId: zhao_item.documentId,
      filename: zhao_item.filename,
      chunkIndex: zhao_item.chunkIndex,
      excerpt: zhao_item.excerpt
    }));
    await zhao_pool.query(
      'INSERT INTO zhao_chat_messages (zhao_session_id, zhao_role, zhao_content) VALUES (?, ?, ?)',
      [zhao_sessionId, 'user', zhao_question.trim()]
    );
    await zhao_pool.query(
      'INSERT INTO zhao_chat_messages (zhao_session_id, zhao_role, zhao_content, zhao_sources) VALUES (?, ?, ?, ?)',
      [zhao_sessionId, 'assistant', zhao_answer, JSON.stringify(zhao_sourcesSaved)]
    );

    console.log('[zhao_ai] kb-query 完成，sessionId：' + zhao_sessionId);
    return zhao_res.json({
      code: 0,
      msg: zhao_msg,
      data: {
        sessionId: zhao_sessionId,
        answer: zhao_answer,
        sources: zhao_sources.map((zhao_item) => ({
          documentId: zhao_item.documentId,
          filename: zhao_item.filename,
          chunkIndex: zhao_item.chunkIndex,
          excerpt: zhao_item.excerpt
        }))
      }
    });
  } catch (zhao_error) {
    console.error('[zhao_ai] kb-query 异常：', zhao_error);
    return zhao_res.json({ code: 5002, msg: '知识库问答失败：' + zhao_error.message, data: {} });
  }
}

module.exports = { zhao_chat, zhao_kbQuery };
