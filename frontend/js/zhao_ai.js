/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * zhao_ai.js —— AI 游览助手页脚本
 * LLM 调用：POST /api/zhao/ai/chat（后端代理大模型，携带多轮历史上下文）
 * 响应携带 fallback 标记：true 表示大模型额度不足，已降级为站内智能检索
 */
(function () {
  const zhao_body = document.getElementById('zhaoChatBody');
  const zhao_input = document.getElementById('zhaoChatInput');
  const zhao_status = document.getElementById('zhaoAiStatus');
  const zhao_history = []; // 多轮对话上下文

  function zhao_addMsg(zhao_role, zhao_text) {
    const zhao_row = document.createElement('div');
    zhao_row.className = 'zhao_msgRow' + (zhao_role === 'user' ? ' zhao_me' : '');
    zhao_row.innerHTML = `
      <span class="zhao_msgAvatar"><i class="zhao_iconfont">${zhao_role === 'user' ? '&#xe602;' : '&#xe607;'}</i></span>
      <div class="zhao_msgBubble">${zhao_text}</div>`;
    zhao_body.appendChild(zhao_row);
    zhao_body.scrollTop = zhao_body.scrollHeight;
    return zhao_row;
  }

  async function zhao_send(zhao_text) {
    const zhao_msg = (zhao_text || zhao_input.value).trim();
    if (!zhao_msg) return;
    zhao_input.value = '';
    zhao_addMsg('user', zhao_msg);
    zhao_history.push({ role: 'user', content: zhao_msg });

    // 加载中气泡
    const zhao_loadingRow = zhao_addMsg('assistant', '小佟思考中');
    zhao_loadingRow.querySelector('.zhao_msgBubble').classList.add('zhao_loading');

    try {
      const zhao_ret = await zhao_api('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message: zhao_msg, history: zhao_history.slice(-6) })
      });
      // 移除加载气泡
      zhao_loadingRow.remove();
      if (zhao_ret.code === 0) {
        const zhao_reply = zhao_ret.data.reply;
        zhao_addMsg('assistant', zhao_reply);
        zhao_history.push({ role: 'assistant', content: zhao_reply });
        // 降级状态提示
        if (zhao_ret.data.fallback) {
          zhao_status.textContent = '站内检索模式（大模型额度受限，已自动降级）';
          console.warn('LLM 额度受限，本次回答由站内检索降级生成');
        } else {
          zhao_status.textContent = '大模型在线';
        }
      } else {
        zhao_addMsg('assistant', '抱歉，服务暂时不可用：' + zhao_ret.msg);
      }
    } catch (zhao_e) {
      zhao_loadingRow.remove();
      zhao_addMsg('assistant', '网络异常，请稍后再试～');
      console.error('AI 请求失败：', zhao_e);
    }
  }

  document.getElementById('zhaoChatSend').addEventListener('click', () => zhao_send());
  zhao_input.addEventListener('keydown', zhao_e => { if (zhao_e.key === 'Enter') zhao_send(); });
  document.querySelectorAll('#zhaoChatQuick span').forEach(zhao_el => {
    zhao_el.addEventListener('click', () => zhao_send(zhao_el.dataset.zhaoQ));
  });

  // 开场欢迎语
  zhao_addMsg('assistant', '您好，我是故宫游览助手小佟！\n可以问我：宫殿历史、门票预约、游览路线、拍照机位等任何关于故宫的问题～');
})();
