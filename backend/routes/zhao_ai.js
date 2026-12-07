/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * 说明：AI 游览助手路由（后端代理大模型，密钥不出后端）
 */
const zhao_router = require('express').Router();
const zhao_ctrl = require('../controllers/zhao_ai');

zhao_router.post('/chat', zhao_ctrl.zhao_chat);

module.exports = zhao_router;
