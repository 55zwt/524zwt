/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * 说明：前台评论路由（发表评论需登录）
 */
const zhao_router = require('express').Router();
const zhao_ctrl = require('../controllers/zhao_comment');
const { zhao_authRequired } = require('../middleware/zhao_auth');

zhao_router.get('/list', zhao_ctrl.zhao_list);
zhao_router.post('/', zhao_authRequired, zhao_ctrl.zhao_add);

module.exports = zhao_router;
