/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * zhao_profile.js —— 个人中心脚本
 * 页面鉴权：无 token 跳转登录页；渲染用户信息（接口）+ 收藏与历史（本地存储）+ 我的评论（接口）
 */
(function () {
  // 页面加载时校验 token，未登录跳转登录页
  if (!zhao_getToken()) {
    console.warn('个人中心需要登录，跳转登录页');
    location.href = 'login.html?from=profile.html';
    return;
  }

  /* ---------- 用户信息（接口） ---------- */
  (async function () {
    try {
      const zhao_ret = await zhao_api('/user/profile');
      if (zhao_ret.code !== 0) throw new Error(zhao_ret.msg);
      const zhao_u = zhao_ret.data;
      document.getElementById('zhaoAvatarBig').textContent = (zhao_u.zhao_nickname || zhao_u.zhao_username).slice(0, 1);
      document.getElementById('zhaoNickText').textContent = zhao_u.zhao_nickname || zhao_u.zhao_username;
      document.getElementById('zhaoUnameText').textContent = zhao_u.zhao_username;
      document.getElementById('zhaoEmailText').textContent = zhao_u.zhao_email || '未设置';
      document.getElementById('zhaoRegTimeText').textContent = zhao_formatTime(zhao_u.zhao_created_at);
      const zhao_isAdmin = zhao_u.zhao_role === 'admin';
      document.getElementById('zhaoRoleBadge').textContent = zhao_isAdmin ? '管理员' : '普通用户';
      // 非管理员隐藏后台入口（后台接口同样会被服务端 401 拦截）
      if (!zhao_isAdmin) {
        document.getElementById('zhaoAdminEntry').style.display = 'none';
      }
    } catch (zhao_e) { console.error('用户信息加载失败：', zhao_e); }
  })();

  /* ---------- 我的收藏（本地存储 + 详情接口补充标题） ---------- */
  (async function () {
    const zhao_favs = zhao_store.zhao_get('zhao_favs', []);
    const zhao_box = document.getElementById('zhaoFavList');
    if (!zhao_favs.length) { zhao_box.innerHTML = '<li class="zhao_empty">暂无收藏，去详情页点亮收藏吧</li>'; return; }
    try {
      let zhao_html = '';
      for (const zhao_id of zhao_favs.slice(0, 10)) {
        try {
          const zhao_ret = await zhao_api(`/content/detail?id=${zhao_id}`);
          if (zhao_ret.code === 0) {
            zhao_html += `<li><a href="detail.html?id=${zhao_id}">${zhao_ret.data.zhao_title}</a><time>收藏</time></li>`;
          }
        } catch (zhao_e) { /* 单条失败忽略 */ }
      }
      zhao_box.innerHTML = zhao_html || '<li class="zhao_empty">收藏内容可能已下架</li>';
    } catch (zhao_e) { console.error('收藏加载失败：', zhao_e); }
  })();

  /* ---------- 浏览历史（本地存储） ---------- */
  (function () {
    const zhao_hist = zhao_store.zhao_get('zhao_history', []);
    const zhao_box = document.getElementById('zhaoHistList');
    if (!zhao_hist.length) { zhao_box.innerHTML = '<li class="zhao_empty">暂无浏览记录</li>'; return; }
    zhao_box.innerHTML = zhao_hist.slice(0, 10).map(zhao_h => `
      <li><a href="detail.html?id=${zhao_h.id}">${zhao_h.title}</a><time>${zhao_formatTime(zhao_h.time)}</time></li>
    `).join('') + '<li><a href="javascript:;" id="zhaoClearHist" style="color:#c0392b">清空浏览记录</a></li>';
    document.getElementById('zhaoClearHist').addEventListener('click', () => {
      zhao_store.zhao_remove('zhao_history');
      zhao_box.innerHTML = '<li class="zhao_empty">浏览记录已清空</li>';
      zhao_toast('浏览记录已清空');
    });
  })();

  /* ---------- 我的评论（接口） ---------- */
  (async function () {
    try {
      const zhao_ret = await zhao_api('/user/mycomments');
      if (zhao_ret.code !== 0) throw new Error(zhao_ret.msg);
      const zhao_list = zhao_ret.data.list;
      const zhao_box = document.getElementById('zhaoMyCmtList');
      zhao_box.innerHTML = zhao_list.length
        ? zhao_list.map(zhao_c => `
          <li>
            <a href="detail.html?id=${zhao_c.zhao_content_id}">${zhao_c.zhao_content_title || '内容 #' + zhao_c.zhao_content_id}：${zhao_c.zhao_content}</a>
            <time>${zhao_c.zhao_status === 1 ? '已通过' : '待审核'} · ${zhao_formatTime(zhao_c.zhao_created_at)}</time>
          </li>`).join('')
        : '<li class="zhao_empty">还没有发表过评论</li>';
    } catch (zhao_e) { console.error('我的评论加载失败：', zhao_e); }
  })();

  /* ---------- 退出登录 ---------- */
  document.getElementById('zhaoLogoutBtn').addEventListener('click', () => {
    zhao_logout();
    zhao_toast('已退出登录');
    setTimeout(() => location.href = 'index.html', 700);
  });
})();
