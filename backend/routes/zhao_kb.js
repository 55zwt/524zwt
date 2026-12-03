/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash
 */
const zhao_express = require('express');
const zhao_kbController = require('../controllers/zhao_kb');

const zhao_router = zhao_express.Router();

// 上传：先经过 multer 错误包装中间件，再进入业务控制器
zhao_router.post('/documents', zhao_kbController.zhao_uploadMiddleware, zhao_kbController.zhao_uploadDocument);
zhao_router.get('/documents', zhao_kbController.zhao_listDocuments);
zhao_router.delete('/documents/:id', zhao_kbController.zhao_deleteDocument);
zhao_router.post('/documents/:id/parse', zhao_kbController.zhao_parseDocument);

module.exports = zhao_router;
