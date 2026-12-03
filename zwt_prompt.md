<!-- 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-11-30 | 大模型：Tencent Hunyuan Hy -->
# 提示词记录

每次向 AI 发出开发指令后，在文件末尾追加记录，禁止覆盖已有内容。

---

## 记录 1

时间：2026-11-30 | 大模型名称：Tencent Hunyuan Hy

提示词全文：

（二）初始化项目。
提示词参考：
请初始化本项目：
1、git init + .gitignore（排除 node_modules、.env）+ 首次提交
2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
3、创建前端首页index.html，包括姓名**、学号**、项目名称、项目类别（自选、模仿），所有完成的html页面的超链接。有canvas背景动画。主体是页面链接导航。页面美观。
4、创建readme.md，在根目录下，包括学号、姓名。我的学号姓名是24001010524赵婉彤

---

## 记录 2

时间：2026-11-30 | 大模型名称：Tencent Hunyuan Hy

提示词全文：

创建运行项目的bat文件，在根目录下

---

## 记录 3

时间：2026-11-30 | 大模型名称：Tencent Hunyuan Hy

提示词全文：

创建database.html页面，输入用户名，密码，链接数据库，数据库使用mysql，成功和错误都有提示，默认用户名root，密码root。

---

## 记录 4

时间：2026-12-03 | 大模型名称：GLM-5.3-Flash

提示词全文：

你在 Windows 上为"故宫文旅宣传网站"项目实现 LLM 应用实验的后端部分（RAG 知识库问答）。这是编码任务，需要写代码、建库、测试。项目位置：backend（Node.js + Express，端口 524）。按顺序完成三部分：
【一】数据库（任务2）：用 node 脚本（mysql2/promise）连 zhao_db 建四张表并各插入 ≥8 条真实业务意义的故宫测试数据：zhao_kb_documents、zhao_kb_chunks（含 JSON 形式向量）、zhao_chat_sessions、zhao_chat_messages（含 sources JSON）。SQL 全部追加到 zhao_database.md。建库脚本用后删除。
【二】LLM 代理与知识库接口（任务3+4）：新建 backend/services/zhao_llm.js（zhao_chatCompletion 带 60s 超时与取证日志、zhao_embed 在 402 时用汉字 bigram 哈希 256 维本地兜底向量、zhao_cosine）；新建 routes/controllers：/api/ai/chat、/api/ai/kb-query（Top-3 余弦检索+讲解员"小赵"system prompt+兜底回答）、/api/kb/documents 上传(.txt/.pdf≤5MB, multer 2.x)列表删除、/api/kb/documents/:id/parse（500 字符切分重叠 50、pdf-parse）、/api/chat/sessions 会话 CRUD 与消息历史；挂载到 app.js；新建 backend/zhao_system_prompt.md 记录讲解员提示词初稿。
【三】验证：后台运行 node app.js，curl 测试建会话、上传真实 .txt 故宫小文档、列表、parse、kb-query 提问"故宫是谁建的"，断言 code:0 且 sources 非空（LLM 402 时验证兜底链路，402 信息如实放 msg）、历史消息落库、.exe 被拒。接口按格式追加到 zhao_interface.md。临时文档与脚本用后删除。

---

## 记录 5

时间：2026-12-03 | 大模型名称：GLM-5.3-Flash

提示词全文：

/spec `LLM应用设计-实验指导书.docx`完成项目的规划，生成规划文档，暂不实际开发项目，我的项目名称是故宫文旅宣传网站，根据评分标准规划项目开发文档。

---

## 记录 6

时间：2026-12-03 | 大模型名称：GLM-5.3-Flash

提示词全文：

你在 Windows 上为"故宫文旅宣传网站"项目实现 LLM 应用实验的前端部分（RAG 知识库问答的两个新页面）。这是编码任务。项目位置：frontend（仅原生 HTML/CSS/JS，严禁任何第三方库、框架、CDN 链接）。约定：CSS 类名、JS 变量/函数名一律 zhao_ 开头；每个新文件头部注释块（姓名/学号/时间/大模型名称）；所有请求/响应输出到浏览器控制台；风格与现有页面统一；新建页面后在 frontend/index.html 追加超链接入口。做两个页面：【页面1】knowledge.html + zhao_kb.css + zhao_kb.js 知识库管理页：上传 .txt/.pdf（≤5MB 前端校验）、fetch POST /api/kb/documents（FormData 字段 file）、进度提示、文档列表（状态徽章/片段数/时间）、解析按钮 POST /api/kb/documents/:id/parse、删除按钮 DELETE；【页面2】chat.html + zhao_chat.css + zhao_chat.js 智能问答页：左侧会话栏（列表/新建/重命名/删除）、右侧对话区（用户/模型气泡、Enter 发送 Shift+Enter 换行、思考中加载态）、发送 POST /api/ai/kb-query 渲染回答与"【参考来源】文档名·片段N"、切换会话 GET /api/chat/sessions/:id/messages 回放历史、无会话自动新建。
