<!-- 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-11-30 | 大模型：Tencent Hunyuan Hy -->
# 接口记录

每次创建或修改接口后，按以下格式在文件末尾追加，禁止覆盖已有内容：

接口路径 | HTTP 方法 | 请求参数（含示例） | 响应格式（含 JSON 示例） | 修改时间

/api/database/connect | POST | JSON：`{"username":"root","password":"root"}` | 成功：`{"code":0,"msg":"数据库连接成功","data":{}}`；失败：`{"code":1,"msg":"数据库连接失败：...","data":{}}` | 2026-11-30

> 2026-12-07 说明：随着项目确定为「故宫文旅宣传网站」，早期实验接口 /api/database/connect 及其页面已移除，历史记录保留于此。

---

# 故宫文旅宣传网站接口文档（2026-12-07 追加）

通用约定：
- 全部接口以 `/api/` 为前缀，端口 524；响应统一格式 `{ "code": 0, "msg": "提示信息", "data": {...} }`，code=0 成功，401 未登录，1 失败。
- 需登录的接口在请求头携带 `Authorization: Bearer <token>`（登录接口返回的 token，HMAC-SHA256 签名，有效期 7 天）。
- 分页参数：`page`（默认 1）、`size`（默认 8/9/10）；列表响应 data 为 `{ "total": 数量, "list": [...] }`。

## 一、前台接口

/api/zhao/content/list | GET | query：`page=1&size=9&cat=1&recommend=0`（cat 分类 id，recommend=1 只取推荐位） | `{"code":0,"msg":"查询成功","data":{"total":2,"list":[{"id":1,"zhao_title":"太和殿：紫禁城至高殿堂","zhao_summary":"俗称金銮殿…","zhao_image":"images/zhao_c01.svg","zhao_author":"紫禁城编辑部","zhao_views":8643,"zhao_likes":1203,"zhao_created_at":"2026-11-21T02:00:00.000Z","zhao_category_id":1,"zhao_category_name":"宫殿建筑"}]}}` | 2026-12-07

/api/zhao/content/detail | GET | query：`id=1` | `{"code":0,"msg":"查询成功","data":{"id":1,"zhao_category_id":1,"zhao_title":"太和殿：紫禁城至高殿堂","zhao_summary":"…","zhao_detail":"（完整正文，多于列表字段）…","zhao_image":"images/zhao_c01.svg","zhao_author":"紫禁城编辑部","zhao_views":8644,"zhao_likes":1203,"zhao_is_recommend":1,"zhao_status":1,"zhao_created_at":"…","zhao_category_name":"宫殿建筑"}}`；不存在时 `{"code":1,"msg":"内容不存在或已下架","data":null}` | 2026-12-07

/api/zhao/content/search | GET | query：`kw=角楼&page=1&size=9&cat=0`（标题/摘要/正文模糊匹配，按浏览量排序） | `{"code":0,"msg":"搜索成功","data":{"total":2,"list":[…],"kw":"角楼"}}` | 2026-12-07

/api/zhao/category/list | GET | 无 | `{"code":0,"msg":"查询成功","data":{"list":[{"id":1,"zhao_name":"宫殿建筑","zhao_code":"gongdian","zhao_desc":"…"}]}}`（共 8 条启用分类） | 2026-12-07

/api/zhao/content/like/:id | POST | 路径参数 id；需登录（Header 带 token） | 成功 `{"code":0,"msg":"点赞成功","data":null}`；未登录 HTTP 401 `{"code":401,"msg":"未登录或登录已过期","data":null}` | 2026-12-07

/api/zhao/user/register | POST | JSON：`{"username":"zwt2026","password":"123456","nickname":"婉彤爱旅行","email":"zwt2026@zhao524.com"}` | 成功 `{"code":0,"msg":"注册成功，请登录","data":{"id":10}}`；用户名重复 `{"code":1,"msg":"用户名已存在","data":null}` | 2026-12-07

/api/zhao/user/login | POST | JSON：`{"username":"admin","password":"admin123"}` | 成功 `{"code":0,"msg":"登录成功","data":{"token":"MS5hZG1pbi4xNzk3MjI3Mzc1Nzk2.8e1e…","user":{"id":1,"username":"admin","nickname":"站务管理员","role":"admin"}}}`；密码错误 `{"code":1,"msg":"用户名或密码错误","data":null}` | 2026-12-07

/api/zhao/user/profile | GET | 无参数；需登录 | `{"code":0,"msg":"查询成功","data":{"id":1,"zhao_username":"admin","zhao_nickname":"站务管理员","zhao_email":"admin@zhao524.com","zhao_role":"admin","zhao_status":1,"zhao_created_at":"…"}}` | 2026-12-07

/api/zhao/user/mycomments | GET | 无参数；需登录 | `{"code":0,"msg":"查询成功","data":{"list":[{"id":13,"zhao_content_id":1,"zhao_content":"测试评论…","zhao_rating":5,"zhao_status":0,"zhao_created_at":"…","zhao_content_title":"太和殿：紫禁城至高殿堂"}]}}` | 2026-12-07

/api/zhao/comment/list | GET | query：`content_id=1&page=1&size=20`（只返回已通过审核 status=1 的评论） | `{"code":0,"msg":"查询成功","data":{"total":2,"list":[{"id":2,"zhao_username":"红墙掠影","zhao_content":"上午顺光拍全景确实好出片…","zhao_rating":5,"zhao_created_at":"…"}]}}` | 2026-12-07

/api/zhao/comment | POST | JSON：`{"content_id":1,"content":"很棒的攻略！","rating":5}`；需登录 | 成功 `{"code":0,"msg":"评论发表成功，待审核通过后展示","data":{"id":13}}` | 2026-12-07

/api/zhao/ai/chat | POST | JSON：`{"message":"故宫门票多少钱？","history":[{"role":"user","content":"…"},{"role":"assistant","content":"…"}]}` | 成功 `{"code":0,"msg":"AI 回答成功","data":{"reply":"旺季门票 60 元…","fallback":false}}`；大模型额度不足时自动降级 `{"code":0,"msg":"已返回站内智能检索结果","data":{"reply":"您好，我是故宫游览助手小佟…【一日游经典路线】…","fallback":true}}` | 2026-12-07

## 二、后台管理接口（全部需管理员 token，未登录返回 HTTP 401）

/api/zhao/admin/stat/overview | GET | 无参数（需 token） | `{"code":0,"msg":"统计成功","data":{"zhao_counts":{"zhao_content_total":12,"zhao_category_total":8,"zhao_user_total":9,"zhao_comment_total":13,"zhao_view_total":"96634"},"zhao_byCategory":[{"zhao_name":"宫殿建筑","zhao_count":2}],"zhao_last7Days":[{"zhao_date":"2026-12-01","zhao_count":1}],"zhao_topViews":[{"zhao_title":"门票预约与优惠政策全知道","zhao_views":15677}],"zhao_ratingDist":[{"zhao_rating":4,"zhao_count":3}],"zhao_roleDist":[{"zhao_role":"admin","zhao_count":1}]}}` | 2026-12-07

/api/zhao/admin/:entity/list | GET | 路径 entity ∈ content/category/user/comment；query：`page=1&size=8&kw=太和殿` | `{"code":0,"msg":"查询成功","data":{"total":1,"list":[…]}}`；未带 token `{"code":401,"msg":"未登录，访问被拦截","data":null}` | 2026-12-07

/api/zhao/admin/:entity | POST | JSON 为对应实体字段，示例（content）：`{"zhao_title":"测试标题","zhao_category_id":1,"zhao_summary":"摘要","zhao_detail":"正文","zhao_image":"images/zhao_c01.svg","zhao_author":"作者","zhao_is_recommend":0,"zhao_status":1}`；user 实体新增含 `zhao_password`（服务端加密存储，缺省 123456） | 成功 `{"code":0,"msg":"新增成功","data":{"id":13}}` | 2026-12-07

/api/zhao/admin/:entity/:id | PUT | 路径 id + JSON（部分字段即可），示例：`{"zhao_name":"测试分类改"}` | 成功 `{"code":0,"msg":"修改成功","data":null}` | 2026-12-07

/api/zhao/admin/:entity/:id | DELETE | 路径 id | 成功 `{"code":0,"msg":"删除成功","data":{"removed":1}}` | 2026-12-07

接口测试方式：Apifox / Postman / curl 均可；登录接口获取 token 后，将其加入 Header `Authorization: Bearer <token>` 再请求后台接口。
