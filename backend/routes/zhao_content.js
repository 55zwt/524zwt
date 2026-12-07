/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * 说明：前台内容路由
 */
const zhao_router = require('express').Router();
const zhao_ctrl = require('../controllers/zhao_content');
const { zhao_authRequired } = require('../middleware/zhao_auth');

zhao_router.get('/list', zhao_ctrl.zhao_list);
zhao_router.get('/detail', zhao_ctrl.zhao_detail);
zhao_router.get('/search', zhao_ctrl.zhao_search);
zhao_router.post('/like/:id', zhao_authRequired, zhao_ctrl.zhao_like);

module.exports = zhao_router;
