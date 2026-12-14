<!-- 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-11-30 | 大模型：Tencent Hunyuan Hy -->
# 数据库变更记录

每次建表、改表或插入数据后，按执行顺序在文件末尾追加对应 SQL 语句（含测试数据的 INSERT），仅凭本文件即可在新机器上完整重建数据库。禁止覆盖已有内容。

---

## 变更 1：故宫文旅宣传网站建库建表 + 全量测试数据

时间：2026-12-07 | 大模型：GLM-5.3-Flash

说明：本次一次性创建 `zhao_category`、`zhao_content`、`zhao_user`、`zhao_comment` 四张表并插入全部测试数据（8/12/9/12 条），完整 SQL 与根目录交付文件《24001010524-赵婉彤.sql》完全一致，可任选其一在新机器重建数据库。

密码加密规则：`sha256(明文密码 + '::zhao524')` 转 hex 存储（admin 密码 admin123，其余用户密码 123456）。

补充说明（2026-12-14，大模型：GLM-5.3-Flash）：为支持无 MySQL 环境的公网部署演示，`backend/data/zhao_seed.js` 由上述四表的真实数据导出生成（SQLite 兼容建表语句 + 全量 INSERT，与《24001010524-赵婉彤.sql》数据一致）。运行时 `models/zhao_db.js` 优先连接 MySQL；连接失败时自动加载该种子数据到 sql.js 内存库（演示降级模式），本机运行仍以 MySQL 为准，数据库结构与数据未做任何变更。

```sql
CREATE DATABASE IF NOT EXISTS zhao_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE zhao_db;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS zhao_comment;
DROP TABLE IF EXISTS zhao_content;
DROP TABLE IF EXISTS zhao_category;
DROP TABLE IF EXISTS zhao_user;
SET FOREIGN_KEY_CHECKS = 1;

-- 表1：zhao_category 栏目分类表
CREATE TABLE zhao_category (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '分类ID',
  zhao_name VARCHAR(50) NOT NULL COMMENT '分类名称',
  zhao_code VARCHAR(30) NOT NULL UNIQUE COMMENT '分类编码',
  zhao_desc VARCHAR(200) DEFAULT '' COMMENT '分类描述',
  zhao_sort INT DEFAULT 0 COMMENT '排序权重',
  zhao_status TINYINT(1) DEFAULT 1 COMMENT '状态 1启用 0停用',
  zhao_created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='栏目分类表';

INSERT INTO zhao_category (id, zhao_name, zhao_code, zhao_desc, zhao_sort, zhao_status, zhao_created_at) VALUES
(1, '宫殿建筑', 'gongdian', '太和殿、乾清宫等皇家宫殿建筑群介绍', 1, 1, '2026-11-20 09:00:00'),
(2, '珍宝文物', 'zhenbao', '珍宝馆、钟表馆及馆藏文物欣赏', 2, 1, '2026-11-20 09:05:00'),
(3, '御苑景观', 'yuyuan', '御花园、角楼等园林景观推荐', 3, 1, '2026-11-20 09:10:00'),
(4, '历史故事', 'lishi', '紫禁城六百年历史掌故与人物', 4, 1, '2026-11-20 09:15:00'),
(5, '游览攻略', 'gonglue', '路线规划、拍照机位与游览贴士', 5, 1, '2026-11-20 09:20:00'),
(6, '特展活动', 'tezhan', '最新特展、文创活动预告', 6, 1, '2026-11-20 09:25:00'),
(7, '门票服务', 'menpiao', '购票指南、优惠政策说明', 7, 1, '2026-11-20 09:30:00'),
(8, '交通指南', 'jiaotong', '地铁公交路线与周边停车信息', 8, 1, '2026-11-20 09:35:00');

-- 表2：zhao_content 文旅内容表
CREATE TABLE zhao_content (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '内容ID',
  zhao_category_id INT NOT NULL COMMENT '所属分类ID',
  zhao_title VARCHAR(100) NOT NULL COMMENT '标题',
  zhao_summary VARCHAR(300) DEFAULT '' COMMENT '摘要（列表页展示）',
  zhao_detail TEXT COMMENT '详情正文（详情页展示，多于列表内容）',
  zhao_image VARCHAR(200) DEFAULT '' COMMENT '封面图片（本地路径）',
  zhao_author VARCHAR(50) DEFAULT '紫禁城编辑部' COMMENT '作者',
  zhao_views INT DEFAULT 0 COMMENT '浏览量',
  zhao_likes INT DEFAULT 0 COMMENT '点赞数',
  zhao_is_recommend TINYINT(1) DEFAULT 0 COMMENT '是否首页推荐 1是 0否',
  zhao_status TINYINT(1) DEFAULT 1 COMMENT '状态 1上架 0下架',
  zhao_created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',
  KEY idx_zhao_cat (zhao_category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='文旅内容表';

INSERT INTO zhao_content (id, zhao_category_id, zhao_title, zhao_summary, zhao_detail, zhao_image, zhao_author, zhao_views, zhao_likes, zhao_is_recommend, zhao_status, zhao_created_at) VALUES
(1, 1, '太和殿：紫禁城至高殿堂', '俗称金銮殿，现存中国最大的木结构大殿，是明清两代举行重大典礼的场所。', '太和殿俗称金銮殿，位于紫禁城南北主轴线的显要位置，明永乐十八年建成，初名奉天殿，后改名皇极殿，清顺治二年改称太和殿。现存建筑为清康熙三十四年重建形制，殿高约26.92米，连同台基通高35.05米，建筑面积2377平方米，是现存中国最大的木结构大殿。太和殿采用重檐庑殿顶，屋脊上安放十个脊兽，为古建筑中之最高等级。明清两代皇帝登基、大婚、册立皇后、命将出征以及冬至、岁除等重大庆典均在此举行。游客参观时可从太和门广场仰望整座大殿，注意殿内蟠龙金柱与藻井金漆雕龙细节，建议上午顺光方向拍摄全景。', 'images/zhao_c01.svg', '紫禁城编辑部', 8642, 1203, 1, 1, '2026-11-21 10:00:00'),
(2, 1, '乾清宫与交泰殿', '内廷正殿，明代至清初为皇帝寝宫，殿内高悬“正大光明”匾。', '乾清宫是内廷后三宫之一，始建于明永乐十八年，明清两代曾为皇帝的寝宫和处理日常政务之所。雍正即位后移居养心殿，乾清宫转而成为举行内廷典礼和接见官员的场所。殿内高悬顺治御笔“正大光明”匾，清代雍正创立秘密立储制度后，传位诏书即藏于匾后。交泰殿位于乾清宫与坤宁宫之间，为皇后千秋节受贺之地，殿内藏有清代二十五方宝玺。参观时留意殿前金亭铜鹤与日晷嘉量等陈设，了解皇家生活礼仪制度。', 'images/zhao_c02.svg', '紫禁城编辑部', 6318, 902, 1, 1, '2026-11-22 10:00:00'),
(3, 2, '珍宝馆：皇家的珠光宝气', '位于宁寿宫区，陈列金银玉翠、珍珠宝石等清代宫廷珍宝四百余件。', '珍宝馆设在宁寿宫区皇极殿西庑、养性殿、乐寿堂等建筑内，常年展出清代宫廷珍贵文物。馆内珍藏包括金瓯永固杯、大禹治水图玉山（复制陈列）、点翠嵌珍珠妃首饰、金编钟等，涵盖金银器、玉器、珐琅器、首饰等多个门类。其中金瓯永固杯为乾隆皇帝御用酒杯，杯身錾刻缠枝花卉，镶嵌珍珠宝石，寓意江山永固。建议参观时长约1.5小时，馆内光线较暗，请注意保护文物并配合拍照规定。', 'images/zhao_c03.svg', '紫禁城编辑部', 7756, 1105, 1, 1, '2026-11-23 10:00:00'),
(4, 2, '钟表馆：西洋奇巧的时光艺术', '奉先殿内陈列中西各式钟表一百二十余件，多为清宫旧藏。', '钟表馆位于奉先殿，是故宫博物院专门陈列明清时期钟表的展馆。馆藏钟表多为康熙、乾隆年间由广州、苏州等地制造，或由英、法、瑞士等国使节与传教士进献，代表了当时东西方机械工艺的最高水平。其中铜镀金写字人钟为镇馆之宝，钟体分为四层，底层的机械人偶可书写“八方向化，九土来王”八个字，工艺极为精巧。钟表馆需单独购票，每日11:00与14:00有部分钟表演示环节，值得提前排队观看。', 'images/zhao_c04.svg', '紫禁城编辑部', 5420, 856, 0, 1, '2026-11-24 10:00:00'),
(5, 3, '御花园：紫禁城中的山林意趣', '位于中轴线最北端，亭台古柏、堆秀砌山，是帝后休憩游赏之地。', '御花园位于紫禁城中轴线最北端，占地约12000平方米，明代称宫后苑，清代改称御花园。园内主体建筑钦安殿供奉玄天上帝，东西两侧对称布置千秋亭、万春亭、浮碧亭、澄瑞亭等建筑。堆秀山为太湖石叠砌的假山，山上御景亭是重阳节帝后登高远眺之处。园中古柏藤萝姿态万千，连理柏与龙爪槐皆为著名景观。游览建议从神武门出宫前预留40分钟漫步御花园，秋季银杏与海棠景致尤佳。', 'images/zhao_c05.svg', '紫禁城编辑部', 6993, 987, 1, 1, '2026-11-25 10:00:00'),
(6, 3, '角楼：九梁十八柱七十二条脊', '紫禁城四角标志性建筑，结构精巧造型秀丽，是绝佳的摄影机位。', '角楼建于明永乐十八年，位于紫禁城四角城墙之上，是一座四面凸字形平面组合的多角亭式建筑。民间流传其结构为“九梁十八柱七十二条脊”，屋顶三重檐、七十二条脊，檐角秀美造型精巧，是中国古代楼阁式建筑的经典之作。角楼旁的筒子河（护城河）是拍摄倒影的绝佳位置，清晨薄雾与傍晚夕阳时分尤为出片。神武门与东华门外都有良好的拍摄角度，雨后晴天时角楼倒影最完整。', 'images/zhao_c06.svg', '紫禁城编辑部', 9215, 1502, 1, 1, '2026-11-26 10:00:00'),
(7, 4, '永乐迁都与紫禁城的诞生', '明永乐四年开始营建，动用工匠十万、民夫百万，历时十四年建成。', '明成祖朱棣于永乐四年（1406年）下诏营建北京宫殿，永乐十八年（1420年）建成，次年正式迁都北京。营建工程动用全国十万余名工匠、百万余民夫，备料历时十年，采木于川滇，烧砖于山东临清，凿石于房山大石窝。紫禁城营建遵循《周礼·考工记》中“前朝后寝、左祖右社”的都城营造规制，体现了中国古代都城规划的最高理念。此后六百年间，紫禁城历经两次大火与多次重修，1925年成立故宫博物院，昔日的皇家宫禁成为全民共享的文化殿堂。', 'images/zhao_c07.svg', '紫禁城编辑部', 4530, 678, 0, 1, '2026-11-27 10:00:00'),
(8, 4, '溥仪出宫与故宫博物院的成立', '1924年冯玉祥发动北京政变，末代皇帝溥仪出宫，次年故宫博物院开放。', '1924年10月，冯玉祥发动北京政变，11月5日摄政内阁修正《清室优待条件》，末代皇帝溥仪被逐出紫禁城。1925年10月10日，故宫博物院在乾清门广场举行成立典礼，正式对外开放，当日“游人填塞小巷，车马拥塞不通”。故宫博物院的成立使紫禁城从皇家禁地转变为面向公众的博物馆，是中国博物馆史上的里程碑。如今故宫博物院藏品超过186万件（套），每年接待观众上千万，是世界上参观人数最多的博物馆之一。', 'images/zhao_c08.svg', '紫禁城编辑部', 3876, 544, 0, 1, '2026-11-28 10:00:00'),
(9, 5, '一日游经典路线：中轴精华游', '午门入宫沿中轴线北上，约4小时遍览三大殿与后三宫，适合首次游览。', '经典中轴线路推荐：上午8:30从午门入宫，先参观武英殿陶瓷馆（约40分钟），随后沿中轴线依次游览太和门、太和殿、中和殿、保和殿（约1.5小时），在保和殿东侧休息区用简餐。下午游览乾清宫、交泰殿、坤宁宫与御花园（约1.5小时），16:00前从神武门出宫。全程约4小时，步行约5公里。贴士：旺季门票提前7天在官方小程序预约；东六宫人流较少适合安静参观；出宫后可登景山万春亭俯瞰紫禁城全景，门票仅2元，是行程的完美收官。', 'images/zhao_c09.svg', '游览攻略组', 10238, 1876, 1, 1, '2026-11-29 10:00:00'),
(10, 5, '拍照机位指南：出片率最高的十个地点', '角楼倒影、红墙金瓦、雕花宫门，收藏这份机位清单拍出故宫大片。', '故宫出片机位推荐：一、筒子河畔角楼倒影（清晨顺光）；二、午门金水桥（入宫前仰拍）；三、太和殿广场东南角（红墙人少）；四、东筒子长街（红墙纵深感）；五、延禧宫西洋水晶宫（残缺美学）；六、御花园堆秀山（秋景）；七、景山万春亭俯瞰全城（出宫后）；八、慈宁宫花园（幽静人少）；九、箭亭广场（雪后）；十、神武门城台（夜场灯光）。拍摄建议：穿深色或素色服装与红墙形成对比，避开11:00-14:00人流高峰，冬季雪后与银杏季是全年最佳出片时间。', 'images/zhao_c10.svg', '游览攻略组', 12866, 2315, 1, 1, '2026-11-30 10:00:00'),
(11, 6, '冬季特展：紫禁城与丝绸之路', '午门雁翅楼年度大展，汇集丝路沿线文物218件，展期至次年3月。', '故宫博物院年度重磅特展“紫禁城与丝绸之路”将于午门及东西雁翅楼展厅展出，汇集敦煌研究院、新疆维吾尔自治区博物馆等十家文博单位藏品218件（套），包括唐三彩驼俑、波斯银币、于阗玉料等丝路见证文物。展览分为“驼铃古道”“万国来朝”“文明互鉴”三个单元，采用场景复原与数字影像结合的展陈方式。展期自本年12月至次年3月，凭故宫门票免费参观（午门展厅需现场预约）。同期文创商店推出丝路主题徽章、丝巾等联名文创，值得收藏。', 'images/zhao_c11.svg', '紫禁城编辑部', 5102, 733, 0, 1, '2026-12-01 10:00:00'),
(12, 7, '门票预约与优惠政策全知道', '实名制预约购票，旺季提前7天放票，60岁以上老人、儿童等享免票优惠。', '故宫博物院实行实名制预约购票，观众需通过“故宫博物院”官方微信小程序或网站提前购票，旺季（4月1日至10月31日）门票提前7天20:00放票，淡季（11月1日至次年3月31日）同样提前7天放票。票价：旺季60元、淡季40元，珍宝馆、钟表馆每馆10元。优惠政策：60周岁以上老年人凭有效证件免票，6周岁以下或身高1.2米以下儿童免票（需成人携带），大中小学生凭有效学生证享半价20元，残疾人、现役军人及消防救援人员免票。每日16:10停止入宫，闭馆时间为周一（法定节假日除外），请合理规划行程。', 'images/zhao_c12.svg', '紫禁城编辑部', 15677, 2984, 1, 1, '2026-12-02 10:00:00');

-- 表3：zhao_user 用户表（密码为 sha256(明文+'::zhao524') 的 hex 值：admin=admin123，其余=123456）
CREATE TABLE zhao_user (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '用户ID',
  zhao_username VARCHAR(30) NOT NULL UNIQUE COMMENT '用户名（登录账号）',
  zhao_password CHAR(64) NOT NULL COMMENT '密码（SHA-256 加盐加密存储）',
  zhao_nickname VARCHAR(30) DEFAULT '' COMMENT '昵称',
  zhao_email VARCHAR(50) DEFAULT '' COMMENT '邮箱',
  zhao_role VARCHAR(10) DEFAULT 'user' COMMENT '角色 user普通用户 admin管理员',
  zhao_status TINYINT(1) DEFAULT 1 COMMENT '状态 1正常 0禁用',
  zhao_created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

INSERT INTO zhao_user (id, zhao_username, zhao_password, zhao_nickname, zhao_email, zhao_role, zhao_status, zhao_created_at) VALUES
(1, 'admin', 'a3b70ebc878a588bee1ab9fb5c03aff21e60f861ab96fa9039f682e0f7e85b93', '站务管理员', 'admin@zhao524.com', 'admin', 1, '2026-11-20 08:00:00'),
(2, 'zwt2026', 'ee70803f0aa05cb12265f93dee4e97d9f671dd7b3e7084a56e70add452dd55f2', '婉彤爱旅行', 'zwt2026@zhao524.com', 'user', 1, '2026-11-20 09:00:00'),
(3, 'liuyang', 'ee70803f0aa05cb12265f93dee4e97d9f671dd7b3e7084a56e70add452dd55f2', '远山淡影', 'liuyang@zhao524.com', 'user', 1, '2026-11-21 10:30:00'),
(4, 'gugongfen', 'ee70803f0aa05cb12265f93dee4e97d9f671dd7b3e7084a56e70add452dd55f2', '故宫铁粉', 'gugongfen@zhao524.com', 'user', 1, '2026-11-22 14:20:00'),
(5, 'shet摄影', 'ee70803f0aa05cb12265f93dee4e97d9f671dd7b3e7084a56e70add452dd55f2', '红墙掠影', 'sheying@zhao524.com', 'user', 1, '2026-11-23 16:45:00'),
(6, 'historian', 'ee70803f0aa05cb12265f93dee4e97d9f671dd7b3e7084a56e70add452dd55f2', '明清史话', 'historian@zhao524.com', 'user', 1, '2026-11-24 11:10:00'),
(7, 'muzishu', 'ee70803f0aa05cb12265f93dee4e97d9f671dd7b3e7084a56e70add452dd55f2', '木子书屋', 'muzishu@zhao524.com', 'user', 1, '2026-11-25 19:35:00'),
(8, 'tourist888', 'ee70803f0aa05cb12265f93dee4e97d9f671dd7b3e7084a56e70add452dd55f2', '过客八号', 'tourist888@zhao524.com', 'user', 0, '2026-11-26 08:50:00'),
(9, 'chenyi', 'ee70803f0aa05cb12265f93dee4e97d9f671dd7b3e7084a56e70add452dd55f2', '晨逸漫游', 'chenyi@zhao524.com', 'user', 1, '2026-11-27 20:05:00');

-- 表4：zhao_comment 评论表
CREATE TABLE zhao_comment (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '评论ID',
  zhao_content_id INT NOT NULL COMMENT '所评论的内容ID',
  zhao_user_id INT DEFAULT NULL COMMENT '评论用户ID',
  zhao_username VARCHAR(30) DEFAULT '游客' COMMENT '评论人昵称',
  zhao_content VARCHAR(300) NOT NULL COMMENT '评论内容',
  zhao_rating TINYINT DEFAULT 5 COMMENT '评分 1-5',
  zhao_status TINYINT(1) DEFAULT 1 COMMENT '状态 1通过 0待审核',
  zhao_created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '评论时间',
  KEY idx_zhao_content (zhao_content_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='评论表';

INSERT INTO zhao_comment (id, zhao_content_id, zhao_user_id, zhao_username, zhao_content, zhao_rating, zhao_status, zhao_created_at) VALUES
(1, 1, 3, '远山淡影', '太和殿的威严气场照片根本拍不出来，一定要现场感受，震撼！', 5, 1, '2026-11-22 09:15:00'),
(2, 1, 5, '红墙掠影', '上午顺光拍全景确实好出片，东南角人最少，强烈推荐。', 5, 1, '2026-11-22 15:40:00'),
(3, 3, 4, '故宫铁粉', '金瓯永固杯比想象中小但工艺真绝，珍宝馆绝对值回票价。', 5, 1, '2026-11-23 11:20:00'),
(4, 4, 6, '明清史话', '写字人钟的演示一定要看！机械人偶写字的瞬间全场惊叹。', 5, 1, '2026-11-24 13:05:00'),
(5, 6, 5, '红墙掠影', '角楼倒影+晚霞是天花板构图，蹲到闭馆也值了。', 5, 1, '2026-11-25 18:30:00'),
(6, 9, 2, '婉彤爱旅行', '按这条路线走了一遍，4小时刚刚好，攻略很实用！', 5, 1, '2026-11-29 21:10:00'),
(7, 9, 9, '晨逸漫游', '景山收官真的妙，俯瞰整个紫禁城金色屋顶，感动。', 4, 1, '2026-11-30 10:45:00'),
(8, 10, 7, '木子书屋', '机位清单已收藏，延禧宫水晶宫遗址有种特别的美。', 5, 1, '2026-11-30 16:22:00'),
(9, 12, 8, '过客八号', '提醒大家周一闭馆，我白跑了一趟……好在攻略里写了时间。', 4, 1, '2026-12-01 08:55:00'),
(10, 12, 6, '明清史话', '老年人免票政策对爸妈太友好了，建议加粗标红。', 5, 0, '2026-12-02 12:30:00'),
(11, 5, 4, '故宫铁粉', '御花园的连理柏好浪漫，秋天银杏配古柏绝了。', 5, 1, '2026-12-02 17:48:00'),
(12, 2, 9, '晨逸漫游', '“正大光明”匾背后的立储故事讲解牌写得很清楚，长知识。', 4, 1, '2026-12-03 09:36:00');
```

---

## 变更 2：内容封面图片更换为真实照片（.svg → .jpg）

时间：2026-12-07 | 大模型：GLM-5.3-Flash

说明：应用户要求，12 条内容的封面图片由原创 SVG 插画更换为真实故宫照片（来源 Wikimedia Commons 开放授权图库，已下载至本地 frontend/images/，运行时无任何外链，符合"图片全部本地"规范）。按顺序在新机器重建数据库时，先执行变更 1 的建库脚本（其中的图片路径已同步更新为 .jpg），再执行以下 UPDATE 即可保证与当前线上一致：

```sql
UPDATE zhao_content SET zhao_image = 'images/zhao_c01.jpg' WHERE id = 1;
UPDATE zhao_content SET zhao_image = 'images/zhao_c02.jpg' WHERE id = 2;
UPDATE zhao_content SET zhao_image = 'images/zhao_c03.jpg' WHERE id = 3;
UPDATE zhao_content SET zhao_image = 'images/zhao_c04.jpg' WHERE id = 4;
UPDATE zhao_content SET zhao_image = 'images/zhao_c05.jpg' WHERE id = 5;
UPDATE zhao_content SET zhao_image = 'images/zhao_c06.jpg' WHERE id = 6;
UPDATE zhao_content SET zhao_image = 'images/zhao_c07.jpg' WHERE id = 7;
UPDATE zhao_content SET zhao_image = 'images/zhao_c08.jpg' WHERE id = 8;
UPDATE zhao_content SET zhao_image = 'images/zhao_c09.jpg' WHERE id = 9;
UPDATE zhao_content SET zhao_image = 'images/zhao_c10.jpg' WHERE id = 10;
UPDATE zhao_content SET zhao_image = 'images/zhao_c11.jpg' WHERE id = 11;
UPDATE zhao_content SET zhao_image = 'images/zhao_c12.jpg' WHERE id = 12;
```
