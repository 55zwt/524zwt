/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * zhao_common.js —— 公共脚本：fetch 封装（统一响应 / token / 401 拦截）、
 * 页头用户态渲染、滚动监听（返回顶部）、Toast 提示
 */
const zhao_base = '/api/zhao';

/* ---------- 本地存储封装（JS 效果：本地存储） ---------- */
const zhao_store = {
  zhao_get(zhao_key, zhao_def) {
    try {
      const zhao_v = localStorage.getItem(zhao_key);
      return zhao_v === null ? zhao_def : JSON.parse(zhao_v);
    } catch (zhao_e) { return zhao_def; }
  },
  zhao_set(zhao_key, zhao_val) {
    localStorage.setItem(zhao_key, JSON.stringify(zhao_val));
  },
  zhao_remove(zhao_key) { localStorage.removeItem(zhao_key); }
};

/* ---------- 登录态 ---------- */
function zhao_getToken() { return zhao_store.zhao_get('zhao_token', ''); }
function zhao_getUser() { return zhao_store.zhao_get('zhao_user', null); }
function zhao_saveLogin(zhao_token, zhao_user) {
  zhao_store.zhao_set('zhao_token', zhao_token);
  zhao_store.zhao_set('zhao_user', zhao_user);
}
function zhao_logout() {
  zhao_store.zhao_remove('zhao_token');
  zhao_store.zhao_remove('zhao_user');
  console.log('已退出登录，清除本地 token');
}

/* ---------- Toast 提示 ---------- */
let zhao_toastTimer = null;
function zhao_toast(zhao_msg) {
  let zhao_el = document.getElementById('zhaoToast');
  if (!zhao_el) {
    zhao_el = document.createElement('div');
    zhao_el.id = 'zhaoToast';
    zhao_el.className = 'zhao_toast';
    document.body.appendChild(zhao_el);
  }
  zhao_el.textContent = zhao_msg;
  zhao_el.classList.add('zhao_show');
  clearTimeout(zhao_toastTimer);
  zhao_toastTimer = setTimeout(() => zhao_el.classList.remove('zhao_show'), 2200);
}

/* ---------- 统一 fetch 封装：自动带 token，401 统一拦截跳转登录页 ---------- */
async function zhao_api(zhao_url, zhao_options = {}) {
  const zhao_headers = Object.assign({ 'Content-Type': 'application/json' }, zhao_options.headers || {});
  const zhao_token = zhao_getToken();
  if (zhao_token) zhao_headers['Authorization'] = 'Bearer ' + zhao_token;
  const zhao_ret = await fetch(zhao_base + zhao_url, Object.assign({}, zhao_options, { headers: zhao_headers }));
  let zhao_json = null;
  try { zhao_json = await zhao_ret.json(); } catch (zhao_e) {
    console.error('响应解析失败：', zhao_e);
    throw new Error('服务器响应异常');
  }
  console.log('[API]', zhao_url, '=>', zhao_json);
  // 401 统一拦截：清除登录态并跳转登录页（后台与个人中心依赖此逻辑）
  if (zhao_ret.status === 401 || zhao_json.code === 401) {
    console.error('登录态失效，统一拦截：', zhao_json.msg);
    if (!/login\.html/.test(location.pathname)) {
      zhao_toast('请先登录');
      setTimeout(() => { location.href = 'login.html?from=' + encodeURIComponent(location.pathname.split('/').pop() || 'index.html'); }, 800);
    }
    throw new Error(zhao_json.msg || '未登录');
  }
  return zhao_json;
}

/* ---------- 页头用户态渲染 ---------- */
function zhao_renderUserBox() {
  const zhao_box = document.getElementById('zhaoUserBox');
  if (!zhao_box) return;
  const zhao_user = zhao_getUser();
  if (zhao_user && zhao_getToken()) {
    zhao_box.innerHTML =
      '<a href="profile.html" class="zhao_profileLink"><span class="zhao_avatar">' +
      (zhao_user.nickname || zhao_user.username || '客').slice(0, 1) +
      '</span>' + (zhao_user.nickname || zhao_user.username) + '</a>' +
      '<a href="javascript:;" id="zhaoLogoutBtn">退出</a>';
    const zhao_btn = document.getElementById('zhaoLogoutBtn');
    zhao_btn.addEventListener('click', () => {
      zhao_logout();
      zhao_toast('已退出登录');
      setTimeout(() => location.reload(), 600);
    });
  } else {
    zhao_box.innerHTML = '<a href="login.html">登录</a><a href="register.html" style="border:1px solid #f2c979;color:#f2c979;padding:6px 18px;border-radius:18px">注册</a>';
  }
}

/* ---------- 滚动监听：返回顶部按钮显隐 + 平滑回顶（JS 效果：滚动监听） ---------- */
function zhao_initBackTop() {
  const zhao_btn = document.createElement('button');
  zhao_btn.className = 'zhao_backTop';
  zhao_btn.id = 'zhaoBackTop';
  zhao_btn.innerHTML = '<i class="zhao_iconfont">&#xe606;</i>';
  zhao_btn.title = '返回顶部';
  document.body.appendChild(zhao_btn);
  window.addEventListener('scroll', () => {
    if (window.scrollY > 320) zhao_btn.classList.add('zhao_show');
    else zhao_btn.classList.remove('zhao_show');
  });
  zhao_btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ---------- 时间格式化 ---------- */
function zhao_formatTime(zhao_t) {
  const zhao_d = new Date(zhao_t);
  if (isNaN(zhao_d.getTime())) return '';
  const zhao_p = zhao_n => String(zhao_n).padStart(2, '0');
  return `${zhao_d.getFullYear()}-${zhao_p(zhao_d.getMonth() + 1)}-${zhao_p(zhao_d.getDate())} ${zhao_p(zhao_d.getHours())}:${zhao_p(zhao_d.getMinutes())}`;
}

/* ---------- 页面初始化公共部分 ---------- */
document.addEventListener('DOMContentLoaded', () => {
  zhao_renderUserBox();
  zhao_initBackTop();
  // 当前页导航高亮
  const zhao_page = (location.pathname.split('/').pop() || 'index.html').split('.')[0];
  const zhao_link = document.querySelector(`.zhao_nav a[data-zhao-nav="${zhao_page}"]`);
  if (zhao_link) zhao_link.classList.add('zhao_active');
  console.log('页面加载完成：', zhao_page, '| 登录用户：', zhao_getUser() || '未登录');
});
