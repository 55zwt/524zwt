/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash
 */
require('dotenv').config();

const zhao_express = require('express');
const zhao_cors = require('cors');
const zhao_path = require('path');
const zhao_databaseRouter = require('./routes/zhao_database');
const zhao_aiRouter = require('./routes/zhao_ai');
const zhao_kbRouter = require('./routes/zhao_kb');
const zhao_chatRouter = require('./routes/zhao_chat');

const zhao_app = zhao_express();
const zhao_PORT = 524;

// 支持所有跨域访问
zhao_app.use(zhao_cors({ origin: '*' }));
zhao_app.use(zhao_express.json());
zhao_app.use(zhao_express.urlencoded({ extended: true }));

// 使用 express.static 托管 frontend 目录
zhao_app.use(zhao_express.static(zhao_path.join(__dirname, '..', 'frontend')));

// 数据库连接接口
zhao_app.use('/api/database', zhao_databaseRouter);

// LLM 代理与知识库问答接口
zhao_app.use('/api/ai', zhao_aiRouter);
// 知识库文档上传/解析接口
zhao_app.use('/api/kb', zhao_kbRouter);
// 会话管理接口
zhao_app.use('/api/chat', zhao_chatRouter);

// 所有接口统一以 /api/ 为前缀，未匹配的接口返回统一 JSON 格式
zhao_app.use('/api', (zhao_req, zhao_res) => {
  zhao_res.status(404).json({ code: 1, msg: '接口不存在', data: {} });
});

function zhao_startServer() {
  zhao_app.listen(zhao_PORT, () => {
    console.log(`zwt server is running at http://localhost:${zhao_PORT}`);
  });
}

zhao_startServer();

module.exports = zhao_app;
