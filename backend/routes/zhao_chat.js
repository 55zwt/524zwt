/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash
 */
const zhao_express = require('express');
const zhao_chatController = require('../controllers/zhao_chat');

const zhao_router = zhao_express.Router();

zhao_router.get('/sessions', zhao_chatController.zhao_listSessions);
zhao_router.post('/sessions', zhao_chatController.zhao_createSession);
zhao_router.put('/sessions/:id', zhao_chatController.zhao_renameSession);
zhao_router.delete('/sessions/:id', zhao_chatController.zhao_deleteSession);
zhao_router.get('/sessions/:id/messages', zhao_chatController.zhao_listMessages);

module.exports = zhao_router;
