/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash
 */
document.addEventListener('DOMContentLoaded', function zhao_initChatPage() {
  const zhao_sessionList = document.getElementById('zhao_sessionList');
  const zhao_newSessionBtn = document.getElementById('zhao_newSessionBtn');
  const zhao_messages = document.getElementById('zhao_messages');
  const zhao_chatEmpty = document.getElementById('zhao_chatEmpty');
  const zhao_questionInput = document.getElementById('zhao_questionInput');
  const zhao_sendBtn = document.getElementById('zhao_sendBtn');
  const zhao_toast = document.getElementById('zhao_toast');

  let zhao_sessions = [];        // [{ zhao_id, zhao_name }]
  let zhao_currentSessionId = null;
  let zhao_sending = false;
  let zhao_toastTimer = null;

  function zhao_showToast(zhao_msg, zhao_isSuccess) {
    clearTimeout(zhao_toastTimer);
    zhao_toast.textContent = zhao_msg;
    zhao_toast.className = 'zhao_toast' + (zhao_isSuccess ? ' zhao_toastSuccess' : '');
    zhao_toast.hidden = false;
    zhao_toastTimer = setTimeout(function () {
      zhao_toast.hidden = true;
    }, 3000);
  }

  // 从统一响应 data 中取出列表数组（兼容 data 直接为数组或 data.list 等写法）
  function zhao_extractList(zhao_data) {
    if (Array.isArray(zhao_data)) return zhao_data;
    if (zhao_data && typeof zhao_data === 'object') {
      const zhao_keys = ['list', 'sessions', 'messages', 'items', 'rows', 'records'];
      for (let i = 0; i < zhao_keys.length; i++) {
        if (Array.isArray(zhao_data[zhao_keys[i]])) return zhao_data[zhao_keys[i]];
      }
    }
    return [];
  }

  // 从对象中取第一个非空字段值（兼容后端字段命名差异）
  function zhao_pick(zhao_obj, zhao_keys) {
    for (let i = 0; i < zhao_keys.length; i++) {
      const zhao_value = zhao_obj ? zhao_obj[zhao_keys[i]] : undefined;
      if (zhao_value !== undefined && zhao_value !== null && zhao_value !== '') {
        return zhao_value;
      }
    }
    return '';
  }

  function zhao_normSession(zhao_raw) {
    return {
      zhao_id: String(zhao_pick(zhao_raw, ['id', 'sessionId', 'session_id', '_id'])),
      zhao_name: String(zhao_pick(zhao_raw, ['name', 'sessionName', 'session_name', 'title'])) || '未命名会话'
    };
  }

  async function zhao_loadSessions() {
    try {
      const zhao_response = await fetch('/api/chat/sessions');
      const zhao_data = await zhao_response.json();
      console.log('会话列表响应：', zhao_data);
      if (zhao_data.code === 0) {
        return zhao_extractList(zhao_data.data);
      }
      console.error('获取会话列表失败：', zhao_data.msg);
      zhao_showToast(zhao_data.msg || '获取会话列表失败');
      return [];
    } catch (zhao_error) {
      console.error('获取会话列表请求失败：', zhao_error);
      zhao_showToast('获取会话列表失败，请检查后端服务是否已启动');
      return [];
    }
  }

  async function zhao_createSession(zhao_name) {
    console.log('新建会话请求：POST /api/chat/sessions', { name: zhao_name });
    try {
      const zhao_response = await fetch('/api/chat/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: zhao_name })
      });
      const zhao_data = await zhao_response.json();
      console.log('新建会话响应：', zhao_data);
      if (zhao_data.code === 0) {
        return zhao_data.data || null;
      }
      console.error('新建会话失败：', zhao_data.msg);
      zhao_showToast(zhao_data.msg || '新建会话失败');
      return null;
    } catch (zhao_error) {
      console.error('新建会话请求失败：', zhao_error);
      zhao_showToast('新建会话请求失败，请检查后端服务是否已启动');
      return null;
    }
  }

  async function zhao_renameSession(zhao_session) {
    const zhao_name = window.prompt('请输入新的会话名称：', zhao_session.zhao_name);
    if (zhao_name === null) return;
    const zhao_trimmed = zhao_name.trim();
    if (!zhao_trimmed) {
      zhao_showToast('会话名称不能为空');
      return;
    }
    console.log('重命名会话请求：PUT /api/chat/sessions/' + zhao_session.zhao_id, { name: zhao_trimmed });
    try {
      const zhao_response = await fetch('/api/chat/sessions/' + zhao_session.zhao_id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: zhao_trimmed })
      });
      const zhao_data = await zhao_response.json();
      console.log('重命名会话响应：', zhao_data);
      if (zhao_data.code === 0) {
        zhao_session.zhao_name = zhao_trimmed;
        zhao_renderSessions();
        zhao_showToast(zhao_data.msg || '重命名成功', true);
      } else {
        console.error('重命名会话失败：', zhao_data.msg);
        zhao_showToast(zhao_data.msg || '重命名失败');
      }
    } catch (zhao_error) {
      console.error('重命名会话请求失败：', zhao_error);
      zhao_showToast('重命名请求失败，请检查后端服务是否已启动');
    }
  }

  async function zhao_deleteSession(zhao_session) {
    if (!window.confirm('确定删除会话「' + zhao_session.zhao_name + '」吗？')) return;
    console.log('删除会话请求：DELETE /api/chat/sessions/' + zhao_session.zhao_id);
    try {
      const zhao_response = await fetch('/api/chat/sessions/' + zhao_session.zhao_id, { method: 'DELETE' });
      const zhao_data = await zhao_response.json();
      console.log('删除会话响应：', zhao_data);
      if (zhao_data.code === 0) {
        zhao_showToast(zhao_data.msg || '删除成功', true);
        await zhao_refreshSessions(null);
      } else {
        console.error('删除会话失败：', zhao_data.msg);
        zhao_showToast(zhao_data.msg || '删除失败');
      }
    } catch (zhao_error) {
      console.error('删除会话请求失败：', zhao_error);
      zhao_showToast('删除请求失败，请检查后端服务是否已启动');
    }
  }

  function zhao_renderSessions() {
    zhao_sessionList.textContent = '';
    zhao_sessions.forEach(function (zhao_session) {
      const zhao_item = document.createElement('div');
      zhao_item.className = 'zhao_sessionItem' + (zhao_session.zhao_id === zhao_currentSessionId ? ' zhao_sessionItemActive' : '');

      const zhao_nameSpan = document.createElement('span');
      zhao_nameSpan.className = 'zhao_sessionName';
      zhao_nameSpan.textContent = zhao_session.zhao_name;
      zhao_nameSpan.title = zhao_session.zhao_name;

      const zhao_actions = document.createElement('div');
      zhao_actions.className = 'zhao_sessionActions';

      const zhao_renameBtn = document.createElement('button');
      zhao_renameBtn.type = 'button';
      zhao_renameBtn.textContent = '重命名';
      zhao_renameBtn.addEventListener('click', function (zhao_event) {
        zhao_event.stopPropagation();
        zhao_renameSession(zhao_session);
      });

      const zhao_deleteBtn = document.createElement('button');
      zhao_deleteBtn.type = 'button';
      zhao_deleteBtn.className = 'zhao_sessionDeleteBtn';
      zhao_deleteBtn.textContent = '删除';
      zhao_deleteBtn.addEventListener('click', function (zhao_event) {
        zhao_event.stopPropagation();
        zhao_deleteSession(zhao_session);
      });

      zhao_actions.appendChild(zhao_renameBtn);
      zhao_actions.appendChild(zhao_deleteBtn);
      zhao_item.appendChild(zhao_nameSpan);
      zhao_item.appendChild(zhao_actions);
      zhao_item.addEventListener('click', function () {
        zhao_selectSession(zhao_session);
      });
      zhao_sessionList.appendChild(zhao_item);
    });
  }

  function zhao_clearMessages() {
    const zhao_rows = zhao_messages.querySelectorAll('.zhao_msgRow');
    for (let i = 0; i < zhao_rows.length; i++) {
      zhao_rows[i].remove();
    }
    zhao_chatEmpty.hidden = false;
  }

  function zhao_renderSources(zhao_sources) {
    const zhao_box = document.createElement('div');
    zhao_box.className = 'zhao_sources';

    const zhao_title = document.createElement('div');
    zhao_title.textContent = '【参考来源】';
    zhao_box.appendChild(zhao_title);

    zhao_sources.forEach(function (zhao_source, zhao_i) {
      const zhao_filename = zhao_pick(zhao_source, ['filename', 'file_name', 'name', 'documentName']);
      const zhao_chunkIndex = zhao_pick(zhao_source, ['chunkIndex', 'chunk_index']);
      const zhao_excerpt = zhao_pick(zhao_source, ['excerpt', 'content', 'text']);

      const zhao_line = document.createElement('div');
      zhao_line.className = 'zhao_sourcesLine';
      let zhao_text = (zhao_i + 1) + '. ' + (zhao_filename || '未知文档');
      if (zhao_chunkIndex !== '') {
        zhao_text += ' · 片段' + zhao_chunkIndex;
      }
      zhao_line.textContent = zhao_text;
      if (zhao_excerpt) {
        zhao_line.title = zhao_excerpt;
      }
      zhao_box.appendChild(zhao_line);
    });

    return zhao_box;
  }

  function zhao_appendMessage(zhao_role, zhao_text, zhao_sources) {
    const zhao_isUser = zhao_role === 'user';
    zhao_chatEmpty.hidden = true;

    const zhao_row = document.createElement('div');
    zhao_row.className = 'zhao_msgRow ' + (zhao_isUser ? 'zhao_msgRowUser' : 'zhao_msgRowModel');

    const zhao_bubble = document.createElement('div');
    zhao_bubble.className = 'zhao_bubble ' + (zhao_isUser ? 'zhao_bubbleUser' : 'zhao_bubbleModel');

    const zhao_tag = document.createElement('div');
    zhao_tag.className = 'zhao_roleTag';
    zhao_tag.textContent = zhao_isUser ? '我' : '故宫问答助手';

    const zhao_content = document.createElement('div');
    zhao_content.className = 'zhao_msgContent';
    zhao_content.textContent = zhao_text || ''; // CSS pre-wrap 处理换行

    zhao_bubble.appendChild(zhao_tag);
    zhao_bubble.appendChild(zhao_content);
    if (!zhao_isUser && Array.isArray(zhao_sources) && zhao_sources.length) {
      zhao_bubble.appendChild(zhao_renderSources(zhao_sources));
    }

    zhao_row.appendChild(zhao_bubble);
    zhao_messages.appendChild(zhao_row);
    zhao_messages.scrollTop = zhao_messages.scrollHeight;
  }

  function zhao_showLoading() {
    const zhao_row = document.createElement('div');
    zhao_row.className = 'zhao_msgRow zhao_msgRowModel';
    zhao_row.id = 'zhao_loadingRow';

    const zhao_bubble = document.createElement('div');
    zhao_bubble.className = 'zhao_bubble zhao_bubbleModel zhao_loadingBubble';

    const zhao_text = document.createElement('span');
    zhao_text.textContent = '思考中';
    zhao_bubble.appendChild(zhao_text);
    for (let i = 0; i < 3; i++) {
      const zhao_dot = document.createElement('span');
      zhao_dot.className = 'zhao_dot';
      zhao_bubble.appendChild(zhao_dot);
    }

    zhao_row.appendChild(zhao_bubble);
    zhao_messages.appendChild(zhao_row);
    zhao_messages.scrollTop = zhao_messages.scrollHeight;
  }

  function zhao_hideLoading() {
    const zhao_row = document.getElementById('zhao_loadingRow');
    if (zhao_row) zhao_row.remove();
  }

  async function zhao_loadMessages(zhao_sessionId) {
    zhao_clearMessages();
    try {
      const zhao_response = await fetch('/api/chat/sessions/' + zhao_sessionId + '/messages');
      const zhao_data = await zhao_response.json();
      console.log('历史消息响应：', zhao_data);
      if (zhao_data.code === 0) {
        const zhao_list = zhao_extractList(zhao_data.data);
        zhao_list.forEach(function (zhao_msg) {
          const zhao_role = String(zhao_pick(zhao_msg, ['role', 'sender', 'who'])).toLowerCase();
          const zhao_content = zhao_pick(zhao_msg, ['content', 'answer', 'text', 'message']);
          const zhao_sources = (zhao_msg && (zhao_msg.sources || zhao_msg.zhao_sources)) || [];
          zhao_appendMessage(zhao_role === 'user' ? 'user' : 'model', zhao_content, zhao_sources);
        });
        if (!zhao_list.length) {
          zhao_chatEmpty.hidden = false;
        }
      } else {
        console.error('获取历史消息失败：', zhao_data.msg);
        zhao_showToast(zhao_data.msg || '获取历史消息失败');
      }
    } catch (zhao_error) {
      console.error('获取历史消息请求失败：', zhao_error);
      zhao_showToast('获取历史消息失败，请检查后端服务是否已启动');
    }
  }

  function zhao_selectSession(zhao_session) {
    if (zhao_session.zhao_id === zhao_currentSessionId) return;
    zhao_currentSessionId = zhao_session.zhao_id;
    zhao_renderSessions();
    zhao_loadMessages(zhao_currentSessionId);
  }

  async function zhao_refreshSessions(zhao_preferId) {
    const zhao_list = await zhao_loadSessions();
    zhao_sessions = zhao_list.map(zhao_normSession);
    if (!zhao_sessions.length) {
      zhao_currentSessionId = null;
      zhao_renderSessions();
      zhao_clearMessages();
      return;
    }
    let zhao_target = null;
    if (zhao_preferId !== null && zhao_preferId !== undefined) {
      zhao_target = zhao_sessions.find(function (zhao_s) {
        return zhao_s.zhao_id === String(zhao_preferId);
      });
    }
    if (!zhao_target) {
      zhao_target = zhao_sessions[0];
    }
    zhao_currentSessionId = zhao_target.zhao_id;
    zhao_renderSessions();
    await zhao_loadMessages(zhao_currentSessionId);
  }

  async function zhao_sendQuestion() {
    if (zhao_sending) return;
    const zhao_question = zhao_questionInput.value.trim();
    if (!zhao_question) {
      zhao_showToast('请输入问题');
      return;
    }
    if (!zhao_currentSessionId) {
      zhao_showToast('请先新建或选择一个会话');
      return;
    }

    zhao_sending = true;
    zhao_sendBtn.disabled = true;
    zhao_appendMessage('user', zhao_question, null);
    zhao_questionInput.value = '';
    zhao_showLoading();

    const zhao_body = { sessionId: zhao_currentSessionId, question: zhao_question };
    console.log('发送问题请求：POST /api/ai/kb-query', zhao_body);
    try {
      const zhao_response = await fetch('/api/ai/kb-query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(zhao_body)
      });
      const zhao_data = await zhao_response.json();
      console.log('智能问答响应：', zhao_data);
      zhao_hideLoading();
      if (zhao_data.code === 0) {
        const zhao_result = zhao_data.data || {};
        const zhao_answer = zhao_pick(zhao_result, ['answer', 'content', 'text', 'reply']);
        const zhao_sources = zhao_result.sources || [];
        zhao_appendMessage('model', zhao_answer || '（未返回答案内容）', zhao_sources);
      } else {
        console.error('智能问答失败：', zhao_data.msg);
        zhao_appendMessage('model', '抱歉，回答失败：' + (zhao_data.msg || '未知错误'), null);
        zhao_showToast(zhao_data.msg || '智能问答失败');
      }
    } catch (zhao_error) {
      console.error('智能问答请求失败：', zhao_error);
      zhao_hideLoading();
      zhao_appendMessage('model', '请求失败，请检查后端服务是否已启动。', null);
      zhao_showToast('请求失败，请检查后端服务是否已启动');
    } finally {
      zhao_sending = false;
      zhao_sendBtn.disabled = false;
      zhao_questionInput.focus();
    }
  }

  async function zhao_newSession() {
    const zhao_defaultName = '会话 ' + (zhao_sessions.length + 1);
    const zhao_name = window.prompt('请输入会话名称：', zhao_defaultName);
    if (zhao_name === null) return;
    const zhao_trimmed = zhao_name.trim() || zhao_defaultName;
    const zhao_created = await zhao_createSession(zhao_trimmed);
    if (!zhao_created) return;
    const zhao_session = zhao_normSession(zhao_created);
    zhao_sessions.push(zhao_session);
    zhao_currentSessionId = zhao_session.zhao_id;
    zhao_renderSessions();
    zhao_clearMessages();
    zhao_questionInput.focus();
  }

  // 输入框：Enter 发送，Shift+Enter 换行
  zhao_questionInput.addEventListener('keydown', function (zhao_event) {
    if (zhao_event.key === 'Enter' && !zhao_event.shiftKey) {
      zhao_event.preventDefault();
      zhao_sendQuestion();
    }
  });

  zhao_sendBtn.addEventListener('click', zhao_sendQuestion);
  zhao_newSessionBtn.addEventListener('click', zhao_newSession);

  // 页面初始化：加载会话，若无会话自动新建一个
  (async function zhao_initChat() {
    const zhao_list = await zhao_loadSessions();
    zhao_sessions = zhao_list.map(zhao_normSession);
    if (!zhao_sessions.length) {
      console.log('当前无会话，自动创建默认会话');
      const zhao_created = await zhao_createSession('故宫问答会话 1');
      if (zhao_created) {
        zhao_sessions = [zhao_normSession(zhao_created)];
      }
    }
    if (zhao_sessions.length) {
      zhao_currentSessionId = zhao_sessions[0].zhao_id;
    }
    zhao_renderSessions();
    if (zhao_currentSessionId) {
      await zhao_loadMessages(zhao_currentSessionId);
    }
  })();
});
