<!-- 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash -->
# 故宫文旅宣传网站

- 姓名：赵婉彤
- 学号：24001010524
- 项目名称：故宫文旅宣传网站（LLM应用设计 · RAG 知识库问答）
- 项目类别：高级网页设计I 全栈三级项目 + LLM 应用实验
- 技术栈：原生 HTML / CSS / JavaScript（前端），Node.js + Express + MySQL（后端），硅基流动大模型 API

## 目录结构

- `frontend/`：前端页面与静态资源（`css/`、`js/`、`fonts/`、`images/`）
- `backend/`：后端服务、MVC 骨架、LLM 服务层与数据库配置
  - `backend/services/zhao_llm.js`：大模型调用服务（对话补全、向量化、余弦相似度）
  - `backend/zhao_system_prompt.md`：讲解员系统提示词与优化说明
  - `backend/zhao_interface.md`：接口文档（追加式）
  - `backend/zhao_database.md`：数据库重建 SQL（追加式，仅凭此文件可重建）

## 功能清单

1. 首页（含 Canvas 粒子动效）与页面导航
2. 数据库连接测试页（database.html）
3. 知识库管理页（knowledge.html）：上传 TXT/PDF（≤5MB）→ 解析切分 → 向量化入库；文档列表、状态徽章、片段数、删除
4. 智能问答页（chat.html）：基于 RAG 的故宫知识问答，回答标注引用来源；会话新建/重命名/删除/历史回放；Enter 发送、Shift+Enter 换行、加载态
5. 后端接口：`/api/ai/chat`（大模型代理）、`/api/ai/kb-query`（检索增强问答）、`/api/kb/documents`（上传/列表/删除/解析）、`/api/chat/sessions`（会话 CRUD 与消息历史），全部统一响应 `{code, msg, data}`

## 启动方式

1. 进入 `backend/` 目录执行 `cnpm i`（失败或超时则执行 `npm i`）
2. 在 `backend/.env` 中配置数据库连接信息（DB_USER、DB_PASSWORD、DB_HOST、DB_NAME）与大模型参数（LLM_API_KEY、LLM_BASE_URL、LLM_MODEL、LLM_EMBEDDING_MODEL）
3. 依据 `backend/zhao_database.md` 中的 SQL 重建数据库
4. 执行 `node app.js`，服务运行于 `http://localhost:524`
5. 浏览器访问 `http://localhost:524` 查看首页，进入"知识库管理"上传故宫资料后即可在"智能问答"提问

## 说明

- API Key 仅保存在服务端 `.env`（已加入 `.gitignore`），前端代码与请求中不出现密钥
- 大模型向量接口不可用（如余额不足）时自动切换本地兜底向量（汉字 bigram 哈希），保证 RAG 全链路可演示；对话接口不可用时问答返回知识库检索原文并在 msg 中如实提示
