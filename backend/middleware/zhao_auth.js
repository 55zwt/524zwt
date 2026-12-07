/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * 说明：token 签发与鉴权中间件（HMAC-SHA256 签名，无第三方依赖）
 */
const zhao_crypto = require('crypto');

const zhao_SECRET = process.env.ZHAO_TOKEN_SECRET || 'zhao524_secret';
const zhao_EXPIRE = 7 * 24 * 60 * 60 * 1000; // token 有效期 7 天

// 签发 token：base64(用户id.角色.过期时间戳) + '.' + HMAC 签名
function zhao_signToken(zhao_id, zhao_role) {
  const zhao_payload = `${zhao_id}.${zhao_role}.${Date.now() + zhao_EXPIRE}`;
  const zhao_body = Buffer.from(zhao_payload).toString('base64url');
  const zhao_sig = zhao_crypto.createHmac('sha256', zhao_SECRET).update(zhao_body).digest('hex');
  return `${zhao_body}.${zhao_sig}`;
}

// 校验 token，返回用户信息；无效返回 null
function zhao_verifyToken(zhao_token) {
  if (!zhao_token || typeof zhao_token !== 'string') return null;
  const zhao_parts = zhao_token.split('.');
  if (zhao_parts.length !== 2) return null;
  const [zhao_body, zhao_sig] = zhao_parts;
  const zhao_expect = zhao_crypto.createHmac('sha256', zhao_SECRET).update(zhao_body).digest('hex');
  if (zhao_sig !== zhao_expect) return null;
  let zhao_arr;
  try {
    zhao_arr = Buffer.from(zhao_body, 'base64url').toString().split('.');
  } catch (zhao_e) {
    return null;
  }
  if (zhao_arr.length !== 3) return null;
  if (Number(zhao_arr[2]) < Date.now()) return null; // 已过期
  return { id: Number(zhao_arr[0]), role: zhao_arr[1] };
}

// 登录鉴权中间件：未登录返回 401
function zhao_authRequired(zhao_req, zhao_res, zhao_next) {
  const zhao_header = zhao_req.headers['authorization'] || '';
  const zhao_token = zhao_header.replace(/^Bearer\s+/i, '');
  const zhao_user = zhao_verifyToken(zhao_token);
  if (!zhao_user) {
    return zhao_res.status(401).json({ code: 401, msg: '未登录或登录已过期', data: null });
  }
  zhao_req.zhao_user = zhao_user;
  zhao_next();
}

// 管理员鉴权中间件：未登录或非 admin 角色均拦截
function zhao_adminRequired(zhao_req, zhao_res, zhao_next) {
  const zhao_header = zhao_req.headers['authorization'] || '';
  const zhao_token = zhao_header.replace(/^Bearer\s+/i, '');
  const zhao_user = zhao_verifyToken(zhao_token);
  if (!zhao_user) {
    return zhao_res.status(401).json({ code: 401, msg: '未登录，访问被拦截', data: null });
  }
  if (zhao_user.role !== 'admin') {
    return zhao_res.status(401).json({ code: 401, msg: '无管理员权限，访问被拦截', data: null });
  }
  zhao_req.zhao_user = zhao_user;
  zhao_next();
}

// 密码加密：sha256(明文 + 盐)
function zhao_hashPassword(zhao_pwd) {
  return zhao_crypto.createHash('sha256').update(String(zhao_pwd) + '::zhao524').digest('hex');
}

module.exports = { zhao_signToken, zhao_verifyToken, zhao_authRequired, zhao_adminRequired, zhao_hashPassword };
