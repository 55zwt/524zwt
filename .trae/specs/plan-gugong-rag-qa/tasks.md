# Tasks · 故宫文旅宣传网站 RAG 知识库问答模块

> 按开发顺序排列；每个任务完成后 git commit 一次，保证提交完整（评分项 1）。

- [x] Task 1: 环境与配置准备
  - [x] 1.1 在 `backend/.env` 追加 `LLM_API_KEY`、`LLM_BASE_URL=https://api.siliconflow.cn/v1`、`LLM_MODEL=deepseek-ai/DeepSeek-V4-Flash`（密钥不进代码/AGENTS.md）
  - [x] 1.2 确认 `.gitignore` 已排除 `.env`；`cnpm i multer`（失败则 `npm i multer`）
  - [x] 1.3 用 curl/Apifox 完成一次 chat/completions 调用验证（已验证连通：请求体/响应体已记录；账户 402 余额不足已确认并设计兜底，待充值后正常计费）
- [x] Task 2: 数据库建表与测试数据
  - [x] 2.1 建 `zhao_kb_documents`、`zhao_kb_chunks`、`zhao_chat_sessions`、`zhao_chat_messages` 四张表
  - [x] 2.2 每张表插入 ≥8 条有真实业务意义的测试数据（故宫文档/片段/会话/消息）
  - [x] 2.3 全部 SQL 按执行顺序追加到 `backend/zhao_database.md`
- [x] Task 3: 后端 LLM 代理接口
  - [x] 3.1 新建 `backend/routes/zhao_ai.js` + `backend/controllers/zhao_ai.js`，实现 `POST /api/ai/chat`（读 .env 组装 messages 转发，统一响应 `{code,msg,data}`）
  - [x] 3.2 补充跨域、超时控制、错误码映射、终端请求/响应日志；在 `app.js` 挂载路由
  - [x] 3.3 接口文档追加到 `backend/zhao_interface.md`
- [x] Task 4: 后端知识库接口（RAG 核心）
  - [x] 4.1 `backend/routes/zhao_kb.js` + `backend/controllers/zhao_kb.js`：`POST /api/kb/documents`（multer 上传，TXT/PDF、≤5MB 校验）
  - [x] 4.2 `GET /api/kb/documents` 文档列表、`DELETE /api/kb/documents/:id` 删除（级联删片段）
  - [x] 4.3 `POST /api/kb/documents/:id/parse`：文本解析 → 按段落/长度切分 → 调硅基流动 embeddings 接口向量化 → 存 `zhao_kb_chunks`
  - [x] 4.4 `POST /api/ai/kb-query`：问题向量化 → 余弦相似度检索 Top-K → 拼装 system 提示词（角色/约束/输出格式/拒答）→ 调 chat/completions → 返回 `{answer, sources}` → 消息落库
  - [x] 4.5 会话接口：`GET/POST /api/chat/sessions`、`PUT /api/chat/sessions/:id`（重命名）、`DELETE`、`GET /api/chat/sessions/:id/messages`（历史回放）
  - [x] 4.6 接口文档追加到 `backend/zhao_interface.md`
- [x] Task 5: 系统提示词设计与优化
  - [x] 5.1 编写故宫文旅讲解员 system prompt 初稿（角色、任务、约束、输出格式、拒答话术），存入 `backend/zhao_system_prompt.md` 并在代码内引用
  - [x] 5.2 对比 ≥2 版提示词/模型的输出差异，形成 ≥100 字优化说明，写入报告素材
- [x] Task 6: 前端知识库管理页
  - [x] 6.1 `frontend/knowledge.html` + `zhao_kb.css` + `zhao_kb.js`：文件上传（进度提示）、文档列表（状态/片段数）、删除
  - [x] 6.2 所有请求/响应输出到浏览器控制台；`frontend/index.html` 追加入口链接
- [x] Task 7: 前端智能问答页
  - [x] 7.1 `frontend/chat.html` + `zhao_chat.css` + `zhao_chat.js`：消息气泡区分用户/模型、Enter 发送 / Shift+Enter 换行、加载状态
  - [x] 7.2 回答渲染 + 引用来源展示；会话列表/重命名/删除/历史回放
  - [x] 7.3 所有请求/响应输出到控制台；`frontend/index.html` 追加入口链接
- [x] Task 8: 测试与证据留存
  - [x] 8.1 功能测试：正常/空/超长输入、特殊字符、连续快速发送、网络中断与超时
  - [x] 8.2 接口测试：curl/Apifox 核对状态码与统一响应格式
  - [x] 8.3 兼容性：Chrome、Edge 及多视口宽度自适应检查
  - [x] 8.4 安全检查：前端代码与 git 提交记录中不含 API Key
  - [ ] 8.5 截图留存：发送给 LLM 的提示词（终端）与模型回复（终端/控制台）——需使用者手动截图并粘贴到项目报告占位处
- [x] Task 9: 文档完善与收尾
  - [x] 9.1 完善 `readme.md`：环境要求、启动步骤、配置项、功能清单
  - [x] 9.2 按指导书"实验课后任务"撰写《LLM应用设计 项目报告》（需求与实现、功能概述、AI 工具与大模型版本、三类截图、提示词优化说明 ≥100 字、项目总结）
  - [ ] 9.3 全量追加记录 `zwt_prompt.md`、`zhao_interface.md`、`zhao_database.md` 后 git 提交并推送 GitHub

# Task Dependencies
- Task 3 依赖 Task 1（需 .env 与可用的 LLM 服务）
- Task 4 依赖 Task 2（需数据表）与 Task 1（需 embeddings/chat API）
- Task 6 依赖 Task 4（需知识库接口）；Task 7 依赖 Task 3 与 Task 4
- Task 8 依赖 Task 6、7；Task 9 依赖 Task 8
- Task 5 可与 Task 4 并行（提示词初稿不依赖代码）
