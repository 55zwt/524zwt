/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * 说明：用户控制器（登录 / 注册 / 个人信息 / 我的评论）
 */
const zhao_service = require('../services/zhao_user');
const { zhao_signToken, zhao_hashPassword } = require('../middleware/zhao_auth');

// POST /api/zhao/user/login
async function zhao_login(zhao_req, zhao_res) {
  try {
    const { username, password } = zhao_req.body || {};
    if (!username || !password) {
      return zhao_res.json({ code: 1, msg: '请输入用户名和密码', data: null });
    }
    const zhao_row = await zhao_service.zhao_findByUsername(username);
    if (!zhao_row || zhao_row.zhao_password !== zhao_hashPassword(password)) {
      return zhao_res.json({ code: 1, msg: '用户名或密码错误', data: null });
    }
    if (zhao_row.zhao_status !== 1) {
      return zhao_res.json({ code: 1, msg: '账号已被禁用，请联系管理员', data: null });
    }
    const zhao_token = zhao_signToken(zhao_row.id, zhao_row.zhao_role);
    zhao_res.json({
      code: 0, msg: '登录成功',
      data: {
        token: zhao_token,
        user: { id: zhao_row.id, username: zhao_row.zhao_username, nickname: zhao_row.zhao_nickname, role: zhao_row.zhao_role }
      }
    });
  } catch (zhao_e) {
    console.error('[user/login]', zhao_e.message);
    zhao_res.json({ code: 1, msg: '登录失败', data: null });
  }
}

// POST /api/zhao/user/register
async function zhao_register(zhao_req, zhao_res) {
  try {
    const { username, password, nickname, email } = zhao_req.body || {};
    if (!username || !password) {
      return zhao_res.json({ code: 1, msg: '用户名和密码不能为空', data: null });
    }
    const zhao_ret = await zhao_service.zhao_register({ zhao_username: username, zhao_password: password, zhao_nickname: nickname, zhao_email: email });
    if (!zhao_ret.zhao_ok) return zhao_res.json({ code: 1, msg: zhao_ret.zhao_msg, data: null });
    zhao_res.json({ code: 0, msg: '注册成功，请登录', data: { id: zhao_ret.zhao_id } });
  } catch (zhao_e) {
    console.error('[user/register]', zhao_e.message);
    zhao_res.json({ code: 1, msg: '注册失败', data: null });
  }
}

// GET /api/zhao/user/profile （需登录）
async function zhao_profile(zhao_req, zhao_res) {
  try {
    const zhao_row = await zhao_service.zhao_findById(zhao_req.zhao_user.id);
    if (!zhao_row) return zhao_res.json({ code: 1, msg: '用户不存在', data: null });
    zhao_res.json({ code: 0, msg: '查询成功', data: zhao_row });
  } catch (zhao_e) {
    console.error('[user/profile]', zhao_e.message);
    zhao_res.json({ code: 1, msg: '个人信息查询失败', data: null });
  }
}

// GET /api/zhao/user/mycomments （需登录）
async function zhao_myComments(zhao_req, zhao_res) {
  try {
    const zhao_rows = await zhao_service.zhao_myComments(zhao_req.zhao_user.id);
    zhao_res.json({ code: 0, msg: '查询成功', data: { list: zhao_rows } });
  } catch (zhao_e) {
    console.error('[user/mycomments]', zhao_e.message);
    zhao_res.json({ code: 1, msg: '评论查询失败', data: null });
  }
}

module.exports = { zhao_login, zhao_register, zhao_profile, zhao_myComments };
