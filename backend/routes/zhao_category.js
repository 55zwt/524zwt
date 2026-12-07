/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * 说明：前台分类路由
 */
const zhao_router = require('express').Router();
const zhao_ctrl = require('../controllers/zhao_category');

zhao_router.get('/list', zhao_ctrl.zhao_list);

module.exports = zhao_router;
