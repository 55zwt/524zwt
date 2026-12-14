/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * 说明：故宫文旅宣传网站后端入口（Express + MySQL，RESTful + MVC，端口 524）
 */
require('dotenv').config();

const zhao_express = require('express');
const zhao_cors = require('cors');
const zhao_path = require('path');

const zhao_contentRouter = require('./routes/zhao_content');
const zhao_categoryRouter = require('./routes/zhao_category');
const zhao_userRouter = require('./routes/zhao_user');
const zhao_commentRouter = require('./routes/zhao_comment');
const zhao_adminRouter = require('./routes/zhao_admin');
const zhao_aiRouter = require('./routes/zhao_ai');

const zhao_app = zhao_express();
const zhao_PORT = process.env.PORT || 524; // 本地固定 524，云端部署读取平台分配的 PORT

// 支持所有跨域访问
zhao_app.use(zhao_cors({ origin: '*' }));
zhao_app.use(zhao_express.json());
zhao_app.use(zhao_express.urlencoded({ extended: true }));

// 使用 express.static 托管 frontend 目录
zhao_app.use(zhao_express.static(zhao_path.join(__dirname, '..', 'frontend')));

// 所有接口统一以 /api/ 为前缀
zhao_app.use('/api/zhao/content', zhao_contentRouter); // 内容：列表/详情/搜索/点赞
zhao_app.use('/api/zhao/category', zhao_categoryRouter); // 分类列表
zhao_app.use('/api/zhao/user', zhao_userRouter);       // 用户：登录/注册/个人中心
zhao_app.use('/api/zhao/comment', zhao_commentRouter); // 评论：列表/发表
zhao_app.use('/api/zhao/admin', zhao_adminRouter);     // 后台管理：4实体CRUD+统计（鉴权）
zhao_app.use('/api/zhao/ai', zhao_aiRouter);           // AI 游览助手

// 未匹配的接口返回统一 JSON 格式
zhao_app.use('/api', (zhao_req, zhao_res) => {
  zhao_res.status(404).json({ code: 1, msg: '接口不存在', data: null });
});

function zhao_startServer() {
  zhao_app.listen(zhao_PORT, '0.0.0.0', () => {
    console.log(`zwt server is running at http://localhost:${zhao_PORT}`);
  });
}

zhao_startServer();

module.exports = zhao_app;
