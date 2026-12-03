/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-11-30 | 大模型：Tencent Hunyuan Hy
 */
const zhao_express = require('express');
const zhao_databaseController = require('../controllers/zhao_database');

const zhao_router = zhao_express.Router();

zhao_router.post('/connect', zhao_databaseController.zhao_connectDatabase);

module.exports = zhao_router;
