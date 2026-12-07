/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * 说明：前台用户路由（登录 / 注册 / 个人信息，个人接口需携带 token）
 */
const zhao_router = require('express').Router();
const zhao_ctrl = require('../controllers/zhao_user');
const { zhao_authRequired } = require('../middleware/zhao_auth');

zhao_router.post('/login', zhao_ctrl.zhao_login);
zhao_router.post('/register', zhao_ctrl.zhao_register);
zhao_router.get('/profile', zhao_authRequired, zhao_ctrl.zhao_profile);
zhao_router.get('/mycomments', zhao_authRequired, zhao_ctrl.zhao_myComments);

module.exports = zhao_router;
