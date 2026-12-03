/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash
 */
// LLM 公共服务层：对话补全、文本向量化（含本地兜底）、余弦相似度

// 调用 chat/completions 接口，返回模型回复文本
async function zhao_chatCompletion(zhao_messages) {
  const zhao_url = (process.env.LLM_BASE_URL || '') + '/chat/completions';
  console.log('[zhao_llm] 调用 chat/completions，模型：' + (process.env.LLM_MODEL || ''));
  console.log('[zhao_llm] 请求 messages：' + JSON.stringify(zhao_messages));

  const zhao_controller = new AbortController();
  const zhao_timer = setTimeout(() => zhao_controller.abort(), 60000); // 60s 超时
  try {
    const zhao_response = await fetch(zhao_url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + (process.env.LLM_API_KEY || '')
      },
      body: JSON.stringify({
        model: process.env.LLM_MODEL,
        messages: zhao_messages,
        stream: false
      }),
      signal: zhao_controller.signal
    });
    let zhao_data = {};
    try {
      zhao_data = await zhao_response.json();
    } catch (zhao_err) {
      zhao_data = {};
    }
    console.log('[zhao_llm] 模型返回：' + JSON.stringify(zhao_data).slice(0, 2000));

    if (!zhao_response.ok) {
      const zhao_message = zhao_data.message || zhao_data.error && zhao_data.error.message || JSON.stringify(zhao_data);
      const zhao_error = new Error('LLM 接口返回 ' + zhao_response.status + '：' + zhao_message);
      zhao_error.zhao_status = zhao_response.status;
      throw zhao_error;
    }
    const zhao_content = zhao_data.choices && zhao_data.choices[0] && zhao_data.choices[0].message
      ? zhao_data.choices[0].message.content
      : '';
    return zhao_content;
  } finally {
    clearTimeout(zhao_timer);
  }
}

// 本地兜底向量：对文本取汉字 character bigram，哈希到 256 维并归一化
function zhao_localEmbed(zhao_text) {
  const zhao_dim = 256;
  const zhao_vec = new Array(zhao_dim).fill(0);
  const zhao_hanzi = (zhao_text || '').match(/[\u4e00-\u9fa5]/g) || [];
  const zhao_units = zhao_hanzi.length >= 2
    ? zhao_hanzi.slice(0, zhao_hanzi.length - 1).map((zhao_ch, zhao_i) => zhao_ch + zhao_hanzi[zhao_i + 1])
    : zhao_hanzi.slice(); // 长度不足 2 时退化为单字
  for (const zhao_bigram of zhao_units) {
    let zhao_hash = 0;
    for (let zhao_i = 0; zhao_i < zhao_bigram.length; zhao_i++) {
      zhao_hash = (zhao_hash * 31 + zhao_bigram.charCodeAt(zhao_i)) >>> 0;
    }
    zhao_vec[zhao_hash % zhao_dim] += 1;
  }
  let zhao_norm = Math.sqrt(zhao_vec.reduce((zhao_sum, zhao_v) => zhao_sum + zhao_v * zhao_v, 0));
  if (zhao_norm === 0) zhao_norm = 1;
  return zhao_vec.map((zhao_v) => zhao_v / zhao_norm);
}

// 批量向量化：优先调用 embeddings 接口，失败（含 402 余额不足）时使用本地兜底向量
async function zhao_embed(zhao_texts) {
  const zhao_url = (process.env.LLM_BASE_URL || '') + '/embeddings';
  console.log('[zhao_llm] 调用 embeddings，模型：' + (process.env.LLM_EMBEDDING_MODEL || '') + '，输入条数：' + zhao_texts.length);
  const zhao_controller = new AbortController();
  const zhao_timer = setTimeout(() => zhao_controller.abort(), 60000);
  try {
    const zhao_response = await fetch(zhao_url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + (process.env.LLM_API_KEY || '')
      },
      body: JSON.stringify({
        model: process.env.LLM_EMBEDDING_MODEL,
        input: zhao_texts
      }),
      signal: zhao_controller.signal
    });
    let zhao_data = {};
    try {
      zhao_data = await zhao_response.json();
    } catch (zhao_err) {
      zhao_data = {};
    }
    if (!zhao_response.ok) {
      throw new Error('LLM 向量接口返回 ' + zhao_response.status + '：' + (zhao_data.message || JSON.stringify(zhao_data)));
    }
    console.log('[zhao_llm] embeddings 返回成功，向量维度：' + (zhao_data.data && zhao_data.data[0] && zhao_data.data[0].embedding ? zhao_data.data[0].embedding.length : 0));
    return zhao_data.data.map((zhao_item) => zhao_item.embedding);
  } catch (zhao_error) {
    console.log('[zhao_llm] embeddings 调用失败（' + zhao_error.message + '），使用本地兜底向量');
    return zhao_texts.map((zhao_text) => zhao_localEmbed(zhao_text));
  } finally {
    clearTimeout(zhao_timer);
  }
}

// 余弦相似度
function zhao_cosine(zhao_a, zhao_b) {
  let zhao_dot = 0;
  let zhao_normA = 0;
  let zhao_normB = 0;
  const zhao_len = Math.min(zhao_a.length, zhao_b.length);
  for (let zhao_i = 0; zhao_i < zhao_len; zhao_i++) {
    zhao_dot += zhao_a[zhao_i] * zhao_b[zhao_i];
    zhao_normA += zhao_a[zhao_i] * zhao_a[zhao_i];
    zhao_normB += zhao_b[zhao_i] * zhao_b[zhao_i];
  }
  if (zhao_normA === 0 || zhao_normB === 0) return 0;
  return zhao_dot / (Math.sqrt(zhao_normA) * Math.sqrt(zhao_normB));
}

module.exports = { zhao_chatCompletion, zhao_embed, zhao_localEmbed, zhao_cosine };
