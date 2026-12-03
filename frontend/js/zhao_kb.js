/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash
 */
document.addEventListener('DOMContentLoaded', function zhao_initKbPage() {
  const zhao_maxSize = 5 * 1024 * 1024; // 5MB
  const zhao_fileInput = document.getElementById('zhao_fileInput');
  const zhao_uploadBtn = document.getElementById('zhao_uploadBtn');
  const zhao_progress = document.getElementById('zhao_progress');
  const zhao_uploadStatus = document.getElementById('zhao_uploadStatus');
  const zhao_docTbody = document.getElementById('zhao_docTbody');
  const zhao_emptyTip = document.getElementById('zhao_emptyTip');
  const zhao_toast = document.getElementById('zhao_toast');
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

  function zhao_setUploadStatus(zhao_msg, zhao_type) {
    zhao_uploadStatus.textContent = zhao_msg;
    zhao_uploadStatus.className = 'zhao_uploadStatus' + (zhao_type ? ' zhao_uploadStatus' + zhao_type : '');
  }

  // 从统一响应 data 中取出列表数组（兼容 data 直接为数组或 data.list 等写法）
  function zhao_extractList(zhao_data) {
    if (Array.isArray(zhao_data)) return zhao_data;
    if (zhao_data && typeof zhao_data === 'object') {
      const zhao_keys = ['list', 'documents', 'items', 'rows', 'records'];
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

  // 归一化文档状态：兼容 0/1/2 与 pending/parsed/failed 等写法
  function zhao_normalizeStatus(zhao_raw) {
    const zhao_value = String(zhao_raw === undefined || zhao_raw === null ? '' : zhao_raw).toLowerCase();
    if (zhao_value === '1' || zhao_value === 'parsed' || zhao_value === 'success' || zhao_value === '已解析') return 'parsed';
    if (zhao_value === '2' || zhao_value === 'failed' || zhao_value === 'error' || zhao_value === '解析失败') return 'failed';
    return 'pending';
  }

  const zhao_statusText = { pending: '未解析', parsed: '已解析', failed: '解析失败' };
  const zhao_statusClass = { pending: 'zhao_statusPending', parsed: 'zhao_statusParsed', failed: 'zhao_statusFailed' };

  function zhao_formatTime(zhao_raw) {
    if (!zhao_raw) return '-';
    const zhao_date = new Date(zhao_raw);
    if (isNaN(zhao_date.getTime())) return String(zhao_raw);
    function zhao_pad(zhao_n) {
      return zhao_n < 10 ? '0' + zhao_n : '' + zhao_n;
    }
    return zhao_date.getFullYear() + '-' + zhao_pad(zhao_date.getMonth() + 1) + '-' + zhao_pad(zhao_date.getDate()) +
      ' ' + zhao_pad(zhao_date.getHours()) + ':' + zhao_pad(zhao_date.getMinutes());
  }

  function zhao_renderTable(zhao_docs) {
    zhao_docTbody.textContent = '';
    zhao_emptyTip.hidden = zhao_docs.length > 0;

    zhao_docs.forEach(function (zhao_doc) {
      const zhao_status = zhao_normalizeStatus(zhao_pick(zhao_doc, ['status', 'parseStatus', 'parse_status', 'state']));

      const zhao_tr = document.createElement('tr');

      const zhao_tdName = document.createElement('td');
      zhao_tdName.textContent = zhao_pick(zhao_doc, ['filename', 'file_name', 'name', 'title']);

      const zhao_tdType = document.createElement('td');
      zhao_tdType.textContent = String(zhao_pick(zhao_doc, ['filetype', 'file_type', 'type', 'format', 'ext'])).toUpperCase() || '-';

      const zhao_tdStatus = document.createElement('td');
      const zhao_statusSpan = document.createElement('span');
      zhao_statusSpan.className = 'zhao_status ' + zhao_statusClass[zhao_status];
      zhao_statusSpan.textContent = zhao_statusText[zhao_status];
      zhao_tdStatus.appendChild(zhao_statusSpan);

      const zhao_tdChunks = document.createElement('td');
      zhao_tdChunks.textContent = zhao_pick(zhao_doc, ['chunk_count', 'chunkCount', 'chunks', 'total_chunks', 'segment_count']) || '0';

      const zhao_tdTime = document.createElement('td');
      zhao_tdTime.textContent = zhao_formatTime(zhao_pick(zhao_doc, ['created_at', 'createdAt', 'create_time', 'createTime', 'created_time']));

      const zhao_tdAction = document.createElement('td');
      const zhao_actionGroup = document.createElement('div');
      zhao_actionGroup.className = 'zhao_actionGroup';

      const zhao_parseBtn = document.createElement('button');
      zhao_parseBtn.type = 'button';
      zhao_parseBtn.className = 'zhao_btn zhao_btnSmall zhao_parseBtn';
      zhao_parseBtn.textContent = '解析';
      zhao_parseBtn.setAttribute('data-id', zhao_pick(zhao_doc, ['id', 'document_id', 'documentId', '_id']));

      const zhao_deleteBtn = document.createElement('button');
      zhao_deleteBtn.type = 'button';
      zhao_deleteBtn.className = 'zhao_btn zhao_btnSmall zhao_btnDanger zhao_deleteBtn';
      zhao_deleteBtn.textContent = '删除';
      zhao_deleteBtn.setAttribute('data-id', zhao_pick(zhao_doc, ['id', 'document_id', 'documentId', '_id']));
      zhao_deleteBtn.setAttribute('data-name', zhao_tdName.textContent);

      zhao_actionGroup.appendChild(zhao_parseBtn);
      zhao_actionGroup.appendChild(zhao_deleteBtn);
      zhao_tdAction.appendChild(zhao_actionGroup);

      zhao_tr.appendChild(zhao_tdName);
      zhao_tr.appendChild(zhao_tdType);
      zhao_tr.appendChild(zhao_tdStatus);
      zhao_tr.appendChild(zhao_tdChunks);
      zhao_tr.appendChild(zhao_tdTime);
      zhao_tr.appendChild(zhao_tdAction);
      zhao_docTbody.appendChild(zhao_tr);
    });
  }

  async function zhao_loadDocuments() {
    try {
      const zhao_response = await fetch('/api/kb/documents');
      const zhao_data = await zhao_response.json();
      console.log('文档列表响应：', zhao_data);
      if (zhao_data.code === 0) {
        zhao_renderTable(zhao_extractList(zhao_data.data));
      } else {
        console.error('获取文档列表失败：', zhao_data.msg);
        zhao_showToast(zhao_data.msg || '获取文档列表失败');
      }
    } catch (zhao_error) {
      console.error('获取文档列表请求失败：', zhao_error);
      zhao_showToast('获取文档列表失败，请检查后端服务是否已启动');
    }
  }

  function zhao_validateFile(zhao_file) {
    if (!zhao_file) return '请先选择要上传的文件';
    const zhao_name = zhao_file.name.toLowerCase();
    if (!zhao_name.endsWith('.txt') && !zhao_name.endsWith('.pdf')) {
      return '仅支持 .txt 或 .pdf 格式的文件';
    }
    if (zhao_file.size > zhao_maxSize) {
      return '文件大小不能超过 5MB';
    }
    return '';
  }

  async function zhao_uploadDocument() {
    const zhao_file = zhao_fileInput.files && zhao_fileInput.files[0];
    const zhao_validateError = zhao_validateFile(zhao_file);
    if (zhao_validateError) {
      console.error('文件校验未通过：', zhao_validateError);
      zhao_showToast(zhao_validateError);
      zhao_setUploadStatus(zhao_validateError, 'Error');
      return;
    }

    const zhao_formData = new FormData();
    zhao_formData.append('file', zhao_file);

    console.log('上传文档请求：', zhao_file.name, zhao_file.size, '字节');
    zhao_uploadBtn.disabled = true;
    zhao_progress.hidden = false;
    zhao_setUploadStatus('正在上传 ' + zhao_file.name + '（' + (zhao_file.size / 1024).toFixed(1) + ' KB）…');

    try {
      const zhao_response = await fetch('/api/kb/documents', {
        method: 'POST',
        body: zhao_formData
      });
      const zhao_data = await zhao_response.json();
      console.log('上传文档响应：', zhao_data);
      if (zhao_data.code === 0) {
        zhao_progress.hidden = true;
        zhao_setUploadStatus(zhao_data.msg || '上传成功', 'Success');
        zhao_showToast(zhao_data.msg || '上传成功', true);
        zhao_fileInput.value = '';
        await zhao_loadDocuments();
      } else {
        console.error('上传文档失败：', zhao_data.msg);
        zhao_progress.hidden = true;
        const zhao_msg = zhao_data.msg || '上传失败';
        zhao_setUploadStatus(zhao_msg, 'Error');
        zhao_showToast(zhao_msg);
      }
    } catch (zhao_error) {
      console.error('上传文档请求失败：', zhao_error);
      zhao_progress.hidden = true;
      const zhao_msg = '上传失败，请检查后端服务是否已启动';
      zhao_setUploadStatus(zhao_msg, 'Error');
      zhao_showToast(zhao_msg);
    } finally {
      zhao_uploadBtn.disabled = false;
    }
  }

  async function zhao_parseDocument(zhao_id, zhao_btn) {
    zhao_btn.disabled = true;
    zhao_btn.textContent = '解析中…';
    console.log('解析文档请求：POST /api/kb/documents/' + zhao_id + '/parse');
    try {
      const zhao_response = await fetch('/api/kb/documents/' + zhao_id + '/parse', { method: 'POST' });
      const zhao_data = await zhao_response.json();
      console.log('解析文档响应：', zhao_data);
      if (zhao_data.code === 0) {
        zhao_showToast(zhao_data.msg || '解析完成', true);
      } else {
        console.error('解析文档失败：', zhao_data.msg);
        zhao_showToast(zhao_data.msg || '解析失败');
      }
    } catch (zhao_error) {
      console.error('解析文档请求失败：', zhao_error);
      zhao_showToast('解析请求失败，请检查后端服务是否已启动');
    } finally {
      zhao_btn.disabled = false;
      zhao_btn.textContent = '解析';
      await zhao_loadDocuments();
    }
  }

  async function zhao_deleteDocument(zhao_id, zhao_name) {
    if (!window.confirm('确定删除文档「' + zhao_name + '」吗？删除后不可恢复。')) return;
    console.log('删除文档请求：DELETE /api/kb/documents/' + zhao_id);
    try {
      const zhao_response = await fetch('/api/kb/documents/' + zhao_id, { method: 'DELETE' });
      const zhao_data = await zhao_response.json();
      console.log('删除文档响应：', zhao_data);
      if (zhao_data.code === 0) {
        zhao_showToast(zhao_data.msg || '删除成功', true);
      } else {
        console.error('删除文档失败：', zhao_data.msg);
        zhao_showToast(zhao_data.msg || '删除失败');
      }
    } catch (zhao_error) {
      console.error('删除文档请求失败：', zhao_error);
      zhao_showToast('删除请求失败，请检查后端服务是否已启动');
    } finally {
      await zhao_loadDocuments();
    }
  }

  // 表格操作按钮事件委托
  zhao_docTbody.addEventListener('click', function (zhao_event) {
    const zhao_btn = zhao_event.target.closest('button');
    if (!zhao_btn) return;
    const zhao_id = zhao_btn.getAttribute('data-id');
    if (!zhao_id) return;
    if (zhao_btn.classList.contains('zhao_parseBtn')) {
      zhao_parseDocument(zhao_id, zhao_btn);
    } else if (zhao_btn.classList.contains('zhao_deleteBtn')) {
      zhao_deleteDocument(zhao_id, zhao_btn.getAttribute('data-name') || '');
    }
  });

  zhao_uploadBtn.addEventListener('click', zhao_uploadDocument);
  zhao_loadDocuments();
});
