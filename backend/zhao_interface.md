<!-- 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-11-30 | 大模型：Tencent Hunyuan Hy -->
# 接口记录

每次创建或修改接口后，按以下格式在文件末尾追加，禁止覆盖已有内容：

接口路径 | HTTP 方法 | 请求参数（含示例） | 响应格式（含 JSON 示例） | 修改时间

/api/database/connect | POST | JSON：`{"username":"root","password":"root"}` | 成功：`{"code":0,"msg":"数据库连接成功","data":{}}`；失败：`{"code":1,"msg":"数据库连接失败：...","data":{}}` | 2026-11-30
