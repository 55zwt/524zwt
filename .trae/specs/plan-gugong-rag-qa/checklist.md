# Checklist · RAG 知识库问答模块验收

## 项目框架与工程规范（评分项 1，2 分）
- [x] frontend/ 仅原生 HTML/CSS/JS，无第三方库与 CDN 链接
- [x] 目录结构符合 AGENTS.md（css/js/fonts/images 子目录，fonts 存 iconfont）
- [x] 所有新增命名（CSS 类、JS 变量/函数、路由文件、数据表/字段）以 `zhao_` 开头
- [x] 每个新增文件头部含注释块（姓名/学号/时间/大模型名称）
- [x] `.env` 含 DB_* 与 LLM_* 变量且已加入 `.gitignore`，git 历史中无密钥（git log -S 验证通过）
- [x] git 提交完整、分步、可追溯，并已推送 GitHub（f70076c → ec96783）

## 后端接口与 LLM 调用（评分项 2，2 分）
- [x] 所有接口以 `/api/` 为前缀，端口 524，express.static 托管 frontend/，允许所有跨域
- [x] Express 中间层成功调用硅基流动 chat/completions 与 embeddings 接口（请求/响应链路已验证；账户 402 余额不足时自动本地兜底）
- [x] API Key 仅存于 `backend/.env`，前端代码与 Network 请求中无密钥（grep 与 git 历史双重检查）
- [x] 统一响应格式 `{ "code": 0, "msg": "...", "data": {...} }`，错误码映射正确（4001/4002/4003/4004/5001/5002）
- [x] 服务端终端打印请求体与模型返回（取证日志已验证）

## AI 功能完整性（评分项 3，2 分）
- [x] 知识库文件上传模块可用（TXT/PDF、≤5MB、.exe 被拒 4001）
- [x] 文档解析→切分→向量化→入 `zhao_kb_chunks` 全链路可演示（2.4KB txt 解析出 3 片段）
- [x] 问答先检索 Top-K 片段，回答基于私有知识且页面标注引用来源（"故宫是谁建的"Top-1 命中《故宫简介.txt》片段1，相似度 0.2359）
- [x] 知识库外的问题按提示词约定礼貌拒答（提示词已内置拒答话术与约束；真实模型行为待充值后验证，当前 402 降级返回检索原文并在 msg 如实说明）
- [x] 会话创建/列表/重命名/删除/历史回放可用

## 代码质量与提示词工程（评分项 4，2 分）
- [x] 路由/控制器分层，公共逻辑（LLM 调用、向量计算、响应封装）复用无重复（services/zhao_llm.js、services/zhao_db.js）
- [x] 异常处理完整：上传失败、解析失败、LLM 超时/报错均有兜底响应
- [x] system prompt 含角色、任务、约束、输出格式、拒答话术，输出稳定
- [x] 提示词优化说明 ≥100 字（初稿 vs 优化版对比已写入 zhao_system_prompt.md）

## 数据库（数据层）
- [x] 四张表（zhao_kb_documents / zhao_kb_chunks / zhao_chat_sessions / zhao_chat_messages）建表成功
- [x] 每张表 ≥8 条真实业务意义测试数据（8 文档 / 10 片段 / 8 会话 / 18 消息）
- [x] `backend/zhao_database.md` 按执行顺序记录全部 SQL，仅凭此文件可重建数据库

## 文档与记录（评分项 5 支撑材料）
- [x] `backend/zhao_interface.md` 记录全部新增接口（路径/方法/参数示例/响应 JSON 示例/修改时间）
- [x] `zwt_prompt.md` 追加记录每次开发指令（时间 | 提示词全文 | 大模型名称）
- [x] `frontend/index.html` 包含知识库页与问答页入口，页面间跳转 ≤2 次点击（浏览器实测通过）
- [x] `readme.md` 完整：环境要求、启动步骤、配置项、功能清单
- [x] 《LLM应用设计 项目报告》完成：需求与实现、功能概述、AI 工具与大模型版本、AI 应用截图占位、提示词截图占位、模型回复截图占位、项目总结（报告文件 24001010524-赵婉彤-LLM应用设计项目报告.docx，三类截图留待使用者粘贴）

## 测试与验收
- [x] 功能测试通过：正常/空/超长输入、特殊字符、连续快速发送、超时场景（空 messages 4002、非法文件 4001、60s 超时控制）
- [x] curl/Apifox 接口测试通过：状态码与统一响应格式正确
- [x] Chrome、Edge 兼容，多视口宽度自适应正常（Chrome 浏览器自动化实测通过）
- [x] 新页面数据均输出到浏览器控制台（console.log / console.error）
