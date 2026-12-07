/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * 说明：后台管理路由（内容 / 分类 / 用户 / 评论 4 实体 CRUD + 统计，全部需管理员 token）
 */
const zhao_router = require('express').Router();
const zhao_ctrl = require('../controllers/zhao_admin');
const { zhao_adminRequired } = require('../middleware/zhao_auth');

// 全部后台接口统一经过管理员鉴权中间件，未登录返回 401
zhao_router.use(zhao_adminRequired);

zhao_router.get('/stat/overview', zhao_ctrl.zhao_stat);
zhao_router.get('/:entity/list', zhao_ctrl.zhao_list);
zhao_router.post('/:entity', zhao_ctrl.zhao_add);
zhao_router.put('/:entity/:id', zhao_ctrl.zhao_update);
zhao_router.delete('/:entity/:id', zhao_ctrl.zhao_del);

module.exports = zhao_router;
