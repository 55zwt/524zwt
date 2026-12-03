# 故宫文旅宣传网站 · RAG 知识库问答模块 规划 Spec

> 实验名称：LLM应用设计（高级网页设计I · 52001CC0DM）
> 项目名称：故宫文旅宣传网站
> 学生：赵婉彤 | 学号：24001010524
> 选题方向：知识库管理（RAG）——指导书四选一中的推荐方向

## Why
在已完成的全栈三级项目（故宫文旅宣传网站，Express + MySQL + 原生前端）基础上，
按《LLM应用设计-实验指导书》要求增加一个具备真实业务场景的 AI 应用模块：
游客可以上传故宫相关资料（TXT/PDF）构建专属知识库，并就故宫历史文化进行智能问答，
回答基于私有知识生成并标注引用来源。同时满足实验考核 5 项评分标准（每项 2 分）。

## What Changes

### 新增后端能力（中间层，Node.js + Express）
- 新增 LLM 代理接口 `POST /api/ai/chat`：前端只传消息，后端从 `.env` 读取
  `LLM_API_KEY` / `LLM_BASE_URL` / `LLM_MODEL`，组装提示词并转发至硅基流动
  chat/completions 接口；密钥绝不出现在前端；统一响应格式
  `{ "code": 0, "msg": "提示信息", "data": {...} }`
- 新增知识库文档接口：
  - `POST /api/kb/documents`：上传 TXT/PDF 文件（multer），格式与大小校验
  - `GET /api/kb/documents`：文档列表（含解析状态、片段数）
  - `DELETE /api/kb/documents/:id`：删除文档及其全部片段
  - `POST /api/kb/documents/:id/parse`：文本解析、切分、向量化入库
- 新增知识库问答接口 `POST /api/ai/kb-query`：问题 → 问题向量化 →
  MySQL 片段表余弦相似度检索 Top-K 片段 → 拼装 system 提示词 →
  调用 LLM 生成带引用来源的回答
- 补充：允许所有来源跨域、超时控制、错误码映射、请求日志（终端打印请求体与模型返回）

### 新增数据层（MySQL，表名 zhao_ 前缀）
- `zhao_kb_documents`：知识库文档表（文件名、类型、状态、片段数等），≥8 条测试数据
- `zhao_kb_chunks`：文档片段表（所属文档、序号、内容、向量 JSON），≥8 条测试数据
- `zhao_chat_sessions`：问答会话表（会话名、创建时间），≥8 条测试数据
- `zhao_chat_messages`：消息表（会话 id、角色 user/assistant、内容、引用来源 JSON），≥8 条测试数据
- 所有建表与 INSERT 追加写入 `backend/zhao_database.md`

### 新增前端页面（原生 HTML/CSS/JS，无第三方库/CDN）
- `frontend/knowledge.html`：知识库管理页（文件列表、上传进度、解析状态、删除）
- `frontend/chat.html`：智能问答页（消息气泡区分用户/模型、Enter 发送 Shift+Enter 换行、
  加载状态、Markdown 级文本渲染、回答下方标注引用来源、会话列表/重命名/删除、历史回放）
- 两页均在 `frontend/index.html` 追加超链接入口；页面间跳转 ≤2 次点击
- 所有请求/响应数据输出到浏览器控制台（console.log / console.error）

### 系统提示词工程
- `backend/zhao_system_prompt.md`（或在代码内常量）：故宫文旅讲解员角色设定、
  任务约束（只依据检索片段作答）、输出格式（回答 + 引用来源列表）、
  无法从片段得到答案时的拒答话术

### 文档与规范（对应评分项）
- 每次接口变更追加 `backend/zhao_interface.md`（路径/方法/参数示例/响应 JSON 示例/时间）
- 每次建表/插数追加 `backend/zhao_database.md`（仅凭此文件可重建数据库）
- 每次开发指令追加 `zwt_prompt.md`（时间 | 提示词全文 | 大模型名称）
- `.env` 增加 `LLM_API_KEY`、`LLM_BASE_URL`、`LLM_MODEL`，保持加入 `.gitignore`
- 完善 `readme.md`：环境要求、启动步骤、配置项、功能清单
- 撰写《LLM应用设计 项目报告》（需求与实现、功能概述、AI 工具与大模型、
  应用/提示词/模型回复截图、项目总结；提示词优化说明 ≥100 字）

### 不做的事情（边界）
- 不改造现有首页、Canvas 页面与数据库管理页面
- 不引入任何前端第三方框架/CDN；后端仅按需新增 multer 等必要依赖
- 不做流式输出（指导书为可选项，非 RAG 核心评分点）
- 不引入独立向量数据库，向量以 JSON 存 MySQL、Node 内计算余弦相似度（小语料足够）

## Impact
- Affected specs: 无既有 spec，本文件为首个
- Affected code:
  - 新增 `backend/routes/zhao_ai.js`、`backend/routes/zhao_kb.js`
  - 新增 `backend/controllers/zhao_ai.js`、`backend/controllers/zhao_kb.js`
  - 修改 `backend/app.js`（挂载新路由）、`backend/.env`（LLM 配置）
  - 新增 `frontend/chat.html`、`frontend/knowledge.html`、
    `frontend/js/zhao_chat.js`、`frontend/js/zhao_kb.js`、
    `frontend/css/zhao_chat.css`、`frontend/css/zhao_kb.css`
  - 修改 `frontend/index.html`（入口链接）、`readme.md`

## 系统架构（数据流）

```
浏览器页面(chat.html / knowledge.html)
   │  fetch  /api/ai/kb-query   /api/kb/documents
   ▼
Express 中间层(端口 524)
   │  校验 · 切分 · 向量化 · 检索 Top-K · 拼装提示词 · 转发
   ├──► MySQL：zhao_kb_documents / zhao_kb_chunks / zhao_chat_sessions / zhao_chat_messages
   │
   └──► 硅基流动 LLM API（chat/completions + embeddings，Key 仅存服务端 .env）
            │
            ▼
   返回回答(JSON) → 后端统一响应 {code,msg,data} → 前端渲染消息与引用来源 → 写入消息表
```

## ADDED Requirements

### Requirement: LLM 中间层代理接口
系统 SHALL 提供 `POST /api/ai/chat` 与 `POST /api/ai/kb-query`，由后端统一持有密钥并转发大模型请求。

#### Scenario: 正常问答
- **WHEN** 游客在问答页输入"太和殿是做什么用的"并发送
- **THEN** 后端检索知识库 Top-K 片段拼入提示词，返回 `{code:0, msg:"ok", data:{answer, sources}}`，
  前端渲染回答与引用来源，且本次问答消息写入 `zhao_chat_messages`

#### Scenario: 密钥不泄露
- **WHEN** 检查所有前端代码与浏览器 Network 请求
- **THEN** 不出现任何 API Key 明文

### Requirement: 知识库文件上传与解析
系统 SHALL 支持上传 TXT/PDF 文件，完成格式校验、文本解析、切分与向量化入库。

#### Scenario: 上传并解析成功
- **WHEN** 游客上传 5MB 以内的 .txt 故宫资料并点击解析
- **THEN** 文档状态变为"已解析"，`zhao_kb_chunks` 生成若干片段及向量，文档列表展示片段数

#### Scenario: 非法文件
- **WHEN** 上传 .exe 或超过大小限制的文件
- **THEN** 返回 `{code:4001, msg:"仅支持 TXT/PDF 且不超过 5MB", data:null}`

### Requirement: 检索增强问答（RAG）
系统 SHALL 在回答前对问题向量化，从片段表检索最相关 Top-K 片段拼入提示词，并在回答中标注引用来源。

#### Scenario: 基于私有知识回答
- **WHEN** 提问内容在已上传文档范围内
- **THEN** 回答内容与文档一致，`sources` 数组包含命中文档名与片段序号

#### Scenario: 超出知识范围
- **WHEN** 提问与知识库无关
- **THEN** 模型按 system 约定礼貌拒答并引导用户换个问题

### Requirement: 会话持久化与历史回放
系统 SHALL 提供会话的创建、列表、重命名、删除与历史消息回放。

#### Scenario: 历史回放
- **WHEN** 游客从会话列表选中历史会话
- **THEN** 按时间顺序回放该会话全部消息（含引用来源）

### Requirement: 工程记录与文档规范
系统 SHALL 在每次接口/数据库变更后追加 `zhao_interface.md`、`zhao_database.md`，开发指令追加 `zwt_prompt.md`。

#### Scenario: 文档可复现
- **WHEN** 新机器上仅凭 `backend/zhao_database.md` 执行 SQL
- **THEN** 可完整重建数据库及全部测试数据

## MODIFIED Requirements
- 无（本模块为纯新增，不修改既有页面与接口行为）

## REMOVED Requirements
- 无

## 评分标准对照表（实验考核 5 × 2 分）

| 评分项 | 得分策略 |
|--------|----------|
| 项目框架与工程规范（2分） | 沿用 frontend/backend 规范目录、AGENTS.md 约定、.env 隔离、git 分步提交 |
| 后端接口与 LLM 调用（2分） | Express 中间层转发、密钥仅存服务端、全跨域、统一响应格式 |
| AI 功能完整性（2分） | RAG 全链路可演示：上传→解析→向量化→检索→带引用回答 |
| 代码质量与提示词工程（2分） | 路由/控制器分层复用、异常处理与错误码映射；system prompt 结构清晰（角色/任务/约束/输出格式/拒答） |
| 实验报告（2分） | 按"实验课后任务"清单撰写报告，截留终端提示词与模型回复证据 |
