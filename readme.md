<!--
 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
-->
# 故宫文旅宣传网站

高级网页设计 I 三级项目 · PC 端 · 前后端分离（路径 A：真实后端 + 真实数据库）

- 姓名：赵婉彤
- 学号：24001010524
- 题目：故宫文旅宣传网站（PC 端）
- 项目类别：自选（原创原型）
- 后端路径：A（Node.js + Express + MySQL）

## 项目概况

以「故宫（紫禁城）文旅宣传」为主题的 PC 端网站，提供宫殿建筑、珍宝文物、御苑景观、历史故事、游览攻略等内容浏览与检索，并配备 AI 游览助手（大模型调用）与后台管理系统（仪表盘图表 + 四实体管理）。前台 9 个页面（index / list / detail / login / register / profile / search / about / ai），后台管理页单独 1 页（admin）。

## 技术架构

- 前端：原生 HTML5 + CSS3 + JavaScript（ES6+），未使用任何框架 / CDN；本地 ECharts 图表库（`frontend/js/lib/echarts.min.js`）；自制 iconfont 图标字体（`frontend/fonts/zhao_iconfont.ttf|woff`，fontTools 构建）；真实故宫照片 15 张（来源 Wikimedia Commons 开放授权图库，已全部下载到本地 `frontend/images/`，运行时无外链）
- 后端：Node.js + Express，RESTful + MVC（routes / controllers / services / models / middleware），端口 524，`express.static` 托管 `frontend/`，支持全跨域
- 数据库：MySQL（库名 `zhao_db`，四张表：zhao_category / zhao_content / zhao_user / zhao_comment，每表 ≥8 条测试数据）
- 登录态：HMAC-SHA256 签名 token（localStorage 保持，7 天有效期），请求头 `Authorization: Bearer <token>`
- 密码：SHA-256 加盐加密存储（`sha256(密码 + '::zhao524')`）
- 图形验证码：Canvas 本地生成（登录 / 注册页，高阶功能）
- LLM 调用：`POST /api/zhao/ai/chat` 后端代理大模型 API（密钥仅存于 backend/.env，不暴露前端）；大模型额度不足时自动降级为基于数据库的站内智能检索问答，保证功能可运行

## 目录结构

```
project/
├── index.html / list.html / detail.html / login.html / register.html
│   profile.html / search.html / about.html / ai.html / admin.html
├── css/zhaowantong.css        # 全站唯一外部样式表（姓名全拼命名）
├── js/                        # 公共脚本 + 各页面脚本 + lib/echarts.min.js
├── fonts/                     # 自制 iconfont 图标字体
├── images/                    # 本地 SVG 图片素材（16 张）
├── backend/                   # Express 后端（MVC）
│   ├── app.js  routes/  controllers/  services/  models/  middleware/
│   ├── zhao_interface.md      # 接口文档（含请求 / 响应示例）
│   └── zhao_database.md       # 数据库变更记录（可据其重建数据库）
├── 24001010524-赵婉彤.sql     # 数据库导出（建库建表 + 全部测试数据）
└── run.bat                    # 一键安装依赖并启动
```

## 本地运行步骤

1. 安装 MySQL 并启动；将根目录《24001010524-赵婉彤.sql》导入（可用 `mysql -u root -p < 24001010524-赵婉彤.sql`，或任意数据库工具执行该文件）
2. 在 `backend/.env` 配置数据库连接（DB_USER / DB_PASSWORD / DB_HOST / DB_NAME），如需 AI 功能另配 LLM_API_URL / LLM_API_KEY / LLM_MODEL
3. 双击 `run.bat`（自动 `cnpm i` 安装依赖并启动），或在 backend 目录手动执行：`cnpm i`（失败则 `npm i`）→ `node app.js`
4. 浏览器访问 `http://localhost:524`（首页）
5. 测试账号：普通用户 `zwt2026 / 123456`；管理员 `admin / admin123`（管理员可在「个人中心」进入后台管理）

## 页面清单（前台 9 页 + 后台 1 页）

| 页面 | 文件 | 层级 | 主要功能 |
| --- | --- | --- | --- |
| 首页 | index.html | 一级 | 轮播图、tab 选项卡、推荐卡片、canvas 粒子、全站导航 |
| 景点栏目 | list.html | 二级 | Grid 双栏、分类筛选、关键词过滤、分页 |
| 内容详情 | detail.html | 三级 | URL 传参 id 加载详情、点赞、收藏、评论 |
| 登录 | login.html | — | 正则校验、Canvas 图形验证码、登录态保持 |
| 注册 | register.html | — | 5 种校验规则、注册接口 |
| 个人中心 | profile.html | — | 用户信息、收藏、浏览历史、我的评论、后台管理入口 |
| 搜索 | search.html | 自选 | 关键词检索、搜索历史（本地存储） |
| 关于故宫 | about.html | 自选 | 开放信息、常见问题手风琴 |
| AI 游览助手 | ai.html | 自选（LLM） | 大模型问答，多轮上下文，降级兜底 |
| 后台管理 | admin.html | 单独计算 | 仪表盘（4 张 ECharts 真实数据图表）+ 内容/分类/用户/评论增删改查（搜索 + 分页） |

## 接口清单（≥5 个，详见 backend/zhao_interface.md）

- `GET /api/zhao/content/list` 分页列表（分类筛选）
- `GET /api/zhao/content/detail?id=` 详情（URL 传参）
- `GET /api/zhao/content/search?kw=` 关键词搜索
- `GET /api/zhao/category/list` 分类列表
- `POST /api/zhao/user/login` / `POST /api/zhao/user/register` 登录注册
- `GET /api/zhao/comment/list` / `POST /api/zhao/comment` 评论
- `POST /api/zhao/content/like/:id` 点赞（需登录）
- `GET /api/zhao/admin/stat/overview` 仪表盘统计
- `/api/zhao/admin/:entity/list|POST|PUT|DELETE` 后台四实体增删改查（需管理员 token）
- `POST /api/zhao/ai/chat` AI 游览助手（LLM 代理）

## 发布

- Git 仓库：https://github.com/55zwt/524zwt （公开）
