<!-- 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-11-30 | 大模型：Tencent Hunyuan Hy -->
# 接口记录

每次创建或修改接口后，按以下格式在文件末尾追加，禁止覆盖已有内容：

接口路径 | HTTP 方法 | 请求参数（含示例） | 响应格式（含 JSON 示例） | 修改时间

/api/database/connect | POST | JSON：`{"username":"root","password":"root"}` | 成功：`{"code":0,"msg":"数据库连接成功","data":{}}`；失败：`{"code":1,"msg":"数据库连接失败：...","data":{}}` | 2026-11-30

## 2026-12-03 LLM 应用实验（RAG 知识库问答）接口（大模型：GLM-5.3-Flash）

/api/ai/chat | POST | JSON：`{"messages":[{"role":"system","content":"你是故宫讲解员"},{"role":"user","content":"你好"}]}` | 成功：`{"code":0,"msg":"对话成功","data":"模型回复文本字符串"}`；messages 为空：`{"code":4002,"msg":"messages 不能为空","data":{}}`；LLM 异常（如余额不足）：`{"code":5001,"msg":"LLM 调用失败：LLM 接口返回 402：Sorry, your account balance is insufficient","data":{}}` | 2026-12-03

/api/ai/kb-query | POST | JSON：`{"sessionId":9,"question":"故宫是谁建的"}`，sessionId 可空（为空自动创建"问答-yyyymmddhhmmss"会话） | 成功：`{"code":0,"msg":"问答成功","data":{"sessionId":9,"answer":"故宫由明成祖朱棣下令营建……【参考来源】故宫简介.txt·片段1","sources":[{"documentId":1,"filename":"故宫简介.txt","chunkIndex":0,"excerpt":"故宫，又称紫禁城……"}]}}`；LLM 不可用时 code 仍为 0，msg 如实携带错误（如 `LLM 暂不可用（LLM 接口返回 402：……），已返回知识库检索结果`），answer 降级为 Top-3 检索原文，结构完整 | 2026-12-03

/api/kb/documents | POST | multipart/form-data，字段名 `file`，示例：`curl -F "file=@故宫简介.txt;type=text/plain" http://localhost:524/api/kb/documents`，仅 .txt/.pdf 且 ≤5MB | 成功：`{"code":0,"msg":"文档上传成功","data":{"id":9,"zhao_filename":"1796280008641-故宫简介.txt","zhao_filetype":"txt","zhao_status":"未解析","zhao_chunk_count":0}}`；类型/大小不符：`{"code":4001,"msg":"仅支持 TXT/PDF 且不超过 5MB","data":{}}` | 2026-12-03

/api/kb/documents | GET | 无参数 | 成功：`{"code":0,"msg":"查询成功","data":{"list":[{"id":1,"zhao_filename":"故宫简介.txt","zhao_filetype":"txt","zhao_status":"已解析","zhao_chunk_count":2,"zhao_created_at":"2026-12-03T06:35:11.000Z"}],"total":8}}` | 2026-12-03

/api/kb/documents/:id | DELETE | 路径参数 id，示例：`/api/kb/documents/9` | 成功（同时删除片段与 uploads 磁盘文件）：`{"code":0,"msg":"文档删除成功","data":{"id":9}}`；文档不存在：`{"code":4005,"msg":"文档不存在","data":{}}` | 2026-12-03

/api/kb/documents/:id/parse | POST | 路径参数 id，无请求体 | 成功：`{"code":0,"msg":"解析成功","data":{"documentId":9,"chunkCount":3,"chunkSize":500,"overlap":50}}`（.txt 按 utf8 读，.pdf 用 pdf-parse 提取；500 字符切分、相邻重叠 50 字符、批量向量化后写 zhao_kb_chunks）；文件缺失/提取失败：`{"code":4006,"msg":"解析失败：未提取到文本内容","data":{}}`，文档状态置"解析失败" | 2026-12-03

/api/chat/sessions | GET | 无参数 | 成功：`{"code":0,"msg":"查询成功","data":{"list":[{"id":9,"zhao_name":"测试会话-全链路","zhao_created_at":"2026-12-03T06:40:08.000Z","zhao_message_count":2}],"total":9}}` | 2026-12-03

/api/chat/sessions | POST | JSON：`{"name":"测试会话-全链路"}` | 成功：`{"code":0,"msg":"会话创建成功","data":{"id":9,"zhao_name":"测试会话-全链路","zhao_created_at":"2026-12-03T06:40:08.000Z"}}`；name 为空：`{"code":4007,"msg":"会话名称不能为空","data":{}}` | 2026-12-03

/api/chat/sessions/:id | PUT | 路径参数 id + JSON：`{"name":"测试会话-已重命名"}` | 成功：`{"code":0,"msg":"重命名成功","data":{"id":9,"zhao_name":"测试会话-已重命名"}}`；会话不存在：`{"code":4004,"msg":"会话不存在","data":{}}` | 2026-12-03

/api/chat/sessions/:id | DELETE | 路径参数 id，示例：`/api/chat/sessions/9` | 成功（连同消息删除）：`{"code":0,"msg":"会话删除成功","data":{"id":9}}`；会话不存在：`{"code":4004,"msg":"会话不存在","data":{}}` | 2026-12-03

/api/chat/sessions/:id/messages | GET | 路径参数 id，示例：`/api/chat/sessions/9/messages` | 成功：`{"code":0,"msg":"查询成功","data":{"list":[{"id":19,"zhao_session_id":9,"zhao_role":"user","zhao_content":"故宫是谁建的","zhao_sources":null,"zhao_created_at":"2026-12-03T06:40:21.000Z"},{"id":20,"zhao_session_id":9,"zhao_role":"assistant","zhao_content":"回答正文……","zhao_sources":[{"documentId":1,"filename":"故宫简介.txt","chunkIndex":0,"excerpt":"……"}],"zhao_created_at":"2026-12-03T06:40:21.000Z"}],"total":2}}`；会话不存在：`{"code":4004,"msg":"会话不存在","data":{}}` | 2026-12-03
