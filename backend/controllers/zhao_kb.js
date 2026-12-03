/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash
 */
const zhao_path = require('path');
const zhao_fs = require('fs');
const zhao_multer = require('multer');
const zhao_pool = require('../services/zhao_db');
const zhao_llm = require('../services/zhao_llm');

// uploads 目录（磁盘存储）
const zhao_uploadDir = zhao_path.join(__dirname, '..', 'uploads');
if (!zhao_fs.existsSync(zhao_uploadDir)) {
  zhao_fs.mkdirSync(zhao_uploadDir, { recursive: true });
}

// 兼容 multer/busboy 对中文文件名的 latin1 解码问题
function zhao_fixFilename(zhao_name) {
  if (!zhao_name) return zhao_name;
  try {
    const zhao_fixed = Buffer.from(zhao_name, 'latin1').toString('utf8');
    return zhao_fixed.indexOf('\uFFFD') === -1 && /[^\x00-\x7F]/.test(zhao_fixed) ? zhao_fixed : zhao_name;
  } catch (zhao_err) {
    return zhao_name;
  }
}

const zhao_storage = zhao_multer.diskStorage({
  destination: function (zhao_req, zhao_file, zhao_cb) {
    zhao_cb(null, zhao_uploadDir);
  },
  filename: function (zhao_req, zhao_file, zhao_cb) {
    // 磁盘文件名 = 时间戳 + 原始文件名，避免重名覆盖；zhao_filename 字段即存该磁盘文件名
    const zhao_original = zhao_fixFilename(zhao_file.originalname);
    zhao_cb(null, Date.now() + '-' + zhao_original);
  }
});

const zhao_upload = zhao_multer({
  storage: zhao_storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: function (zhao_req, zhao_file, zhao_cb) {
    const zhao_ext = zhao_path.extname(zhao_file.originalname || '').toLowerCase();
    if (zhao_ext !== '.txt' && zhao_ext !== '.pdf') {
      const zhao_error = new Error('仅支持 TXT/PDF 且不超过 5MB');
      zhao_error.zhao_code = 4001;
      return zhao_cb(zhao_error);
    }
    zhao_cb(null, true);
  }
});

// multer 错误统一包装为 { code:4001 } 响应
function zhao_uploadMiddleware(zhao_req, zhao_res, zhao_next) {
  zhao_upload.single('file')(zhao_req, zhao_res, function (zhao_error) {
    if (zhao_error) {
      console.error('[zhao_kb] 上传失败：', zhao_error.message);
      return zhao_res.json({ code: 4001, msg: '仅支持 TXT/PDF 且不超过 5MB', data: {} });
    }
    zhao_next();
  });
}

// POST /api/kb/documents 上传文档
async function zhao_uploadDocument(zhao_req, zhao_res) {
  if (!zhao_req.file) {
    return zhao_res.json({ code: 4001, msg: '请通过 multipart 字段 file 上传文件', data: {} });
  }
  const zhao_ext = zhao_path.extname(zhao_req.file.originalname).toLowerCase().replace('.', '');
  try {
    const [zhao_result] = await zhao_pool.query(
      'INSERT INTO zhao_kb_documents (zhao_filename, zhao_filetype, zhao_status, zhao_chunk_count) VALUES (?, ?, ?, ?)',
      [zhao_req.file.filename, zhao_ext, '未解析', 0]
    );
    console.log('[zhao_kb] 文档上传成功：', zhao_req.file.filename);
    return zhao_res.json({
      code: 0,
      msg: '文档上传成功',
      data: {
        id: zhao_result.insertId,
        zhao_filename: zhao_req.file.filename,
        zhao_filetype: zhao_ext,
        zhao_status: '未解析',
        zhao_chunk_count: 0
      }
    });
  } catch (zhao_error) {
    console.error('[zhao_kb] 文档入库失败：', zhao_error);
    return zhao_res.json({ code: 5003, msg: '文档入库失败：' + zhao_error.message, data: {} });
  }
}

// GET /api/kb/documents 文档列表
async function zhao_listDocuments(zhao_req, zhao_res) {
  try {
    const [zhao_rows] = await zhao_pool.query(
      'SELECT id, zhao_filename, zhao_filetype, zhao_status, zhao_chunk_count, zhao_created_at FROM zhao_kb_documents ORDER BY id DESC'
    );
    return zhao_res.json({ code: 0, msg: '查询成功', data: { list: zhao_rows, total: zhao_rows.length } });
  } catch (zhao_error) {
    console.error('[zhao_kb] 文档列表查询失败：', zhao_error);
    return zhao_res.json({ code: 5003, msg: '查询失败：' + zhao_error.message, data: {} });
  }
}

// DELETE /api/kb/documents/:id 删除文档及其片段与磁盘文件
async function zhao_deleteDocument(zhao_req, zhao_res) {
  const zhao_id = zhao_req.params.id;
  try {
    const [zhao_rows] = await zhao_pool.query('SELECT id, zhao_filename FROM zhao_kb_documents WHERE id = ?', [zhao_id]);
    if (zhao_rows.length === 0) {
      return zhao_res.json({ code: 4005, msg: '文档不存在', data: {} });
    }
    const zhao_filename = zhao_rows[0].zhao_filename;
    await zhao_pool.query('DELETE FROM zhao_kb_chunks WHERE zhao_document_id = ?', [zhao_id]);
    await zhao_pool.query('DELETE FROM zhao_kb_documents WHERE id = ?', [zhao_id]);
    // 删除 uploads 中的磁盘文件
    const zhao_filePath = zhao_path.join(zhao_uploadDir, zhao_filename);
    if (zhao_filename && zhao_fs.existsSync(zhao_filePath)) {
      zhao_fs.unlinkSync(zhao_filePath);
    }
    console.log('[zhao_kb] 文档已删除：', zhao_id, zhao_filename);
    return zhao_res.json({ code: 0, msg: '文档删除成功', data: { id: Number(zhao_id) } });
  } catch (zhao_error) {
    console.error('[zhao_kb] 文档删除失败：', zhao_error);
    return zhao_res.json({ code: 5003, msg: '删除失败：' + zhao_error.message, data: {} });
  }
}

// POST /api/kb/documents/:id/parse 解析文档：切分、向量化、写入片段表
async function zhao_parseDocument(zhao_req, zhao_res) {
  const zhao_id = zhao_req.params.id;
  try {
    const [zhao_rows] = await zhao_pool.query('SELECT id, zhao_filename, zhao_filetype, zhao_status FROM zhao_kb_documents WHERE id = ?', [zhao_id]);
    if (zhao_rows.length === 0) {
      return zhao_res.json({ code: 4005, msg: '文档不存在', data: {} });
    }
    const zhao_doc = zhao_rows[0];
    const zhao_filePath = zhao_path.join(zhao_uploadDir, zhao_doc.zhao_filename);
    if (!zhao_fs.existsSync(zhao_filePath)) {
      await zhao_pool.query("UPDATE zhao_kb_documents SET zhao_status = '解析失败' WHERE id = ?", [zhao_id]);
      return zhao_res.json({ code: 4006, msg: '解析失败：磁盘文件不存在（种子测试数据无对应上传文件）', data: {} });
    }

    // 1. 提取文本
    let zhao_text = '';
    if (zhao_doc.zhao_filetype === 'txt') {
      zhao_text = zhao_fs.readFileSync(zhao_filePath, 'utf8');
    } else if (zhao_doc.zhao_filetype === 'pdf') {
      try {
        const zhao_pdfParse = require('pdf-parse');
        const zhao_buffer = zhao_fs.readFileSync(zhao_filePath);
        const zhao_pdf = await zhao_pdfParse(zhao_buffer);
        zhao_text = zhao_pdf.text || '';
      } catch (zhao_error) {
        await zhao_pool.query("UPDATE zhao_kb_documents SET zhao_status = '解析失败' WHERE id = ?", [zhao_id]);
        console.error('[zhao_kb] PDF 解析失败：', zhao_error);
        return zhao_res.json({ code: 4006, msg: '解析失败：PDF 解析组件不可用（' + zhao_error.message + '）', data: {} });
      }
    } else {
      await zhao_pool.query("UPDATE zhao_kb_documents SET zhao_status = '解析失败' WHERE id = ?", [zhao_id]);
      return zhao_res.json({ code: 4006, msg: '解析失败：不支持的文件类型', data: {} });
    }
    zhao_text = String(zhao_text || '').replace(/\r\n/g, '\n').trim();
    if (!zhao_text) {
      await zhao_pool.query("UPDATE zhao_kb_documents SET zhao_status = '解析失败' WHERE id = ?", [zhao_id]);
      return zhao_res.json({ code: 4006, msg: '解析失败：未提取到文本内容', data: {} });
    }

    // 2. 按 500 字符切分，相邻片段重叠 50 字符
    const zhao_size = 500;
    const zhao_overlap = 50;
    const zhao_chunkTexts = [];
    let zhao_start = 0;
    while (zhao_start < zhao_text.length) {
      const zhao_end = Math.min(zhao_start + zhao_size, zhao_text.length);
      zhao_chunkTexts.push(zhao_text.slice(zhao_start, zhao_end));
      if (zhao_end >= zhao_text.length) break;
      zhao_start = zhao_end - zhao_overlap;
    }

    // 3. 批量向量化（LLM 不可用时自动本地兜底）
    const zhao_vectors = await zhao_llm.zhao_embed(zhao_chunkTexts);

    // 4. 写入片段表（重解析时先清空旧片段）
    await zhao_pool.query('DELETE FROM zhao_kb_chunks WHERE zhao_document_id = ?', [zhao_id]);
    for (let zhao_i = 0; zhao_i < zhao_chunkTexts.length; zhao_i++) {
      await zhao_pool.query(
        'INSERT INTO zhao_kb_chunks (zhao_document_id, zhao_chunk_index, zhao_content, zhao_embedding) VALUES (?, ?, ?, ?)',
        [zhao_id, zhao_i, zhao_chunkTexts[zhao_i], JSON.stringify(zhao_vectors[zhao_i])]
      );
    }
    await zhao_pool.query(
      "UPDATE zhao_kb_documents SET zhao_status = '已解析', zhao_chunk_count = ? WHERE id = ?",
      [zhao_chunkTexts.length, zhao_id]
    );

    console.log('[zhao_kb] 解析完成：文档 ' + zhao_id + ' 切片 ' + zhao_chunkTexts.length + ' 个');
    return zhao_res.json({
      code: 0,
      msg: '解析成功',
      data: { documentId: Number(zhao_id), chunkCount: zhao_chunkTexts.length, chunkSize: zhao_size, overlap: zhao_overlap }
    });
  } catch (zhao_error) {
    console.error('[zhao_kb] 解析异常：', zhao_error);
    try {
      await zhao_pool.query("UPDATE zhao_kb_documents SET zhao_status = '解析失败' WHERE id = ?", [zhao_id]);
    } catch (zhao_sqlError) {
      console.error('[zhao_kb] 更新解析状态失败：', zhao_sqlError);
    }
    return zhao_res.json({ code: 5004, msg: '解析失败：' + zhao_error.message, data: {} });
  }
}

module.exports = { zhao_uploadMiddleware, zhao_uploadDocument, zhao_listDocuments, zhao_deleteDocument, zhao_parseDocument };
