/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash
 */
const zhao_express = require('express');
const zhao_aiController = require('../controllers/zhao_ai');

const zhao_router = zhao_express.Router();

zhao_router.post('/chat', zhao_aiController.zhao_chat);
zhao_router.post('/kb-query', zhao_aiController.zhao_kbQuery);

module.exports = zhao_router;
