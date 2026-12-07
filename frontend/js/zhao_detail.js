/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * zhao_detail.js —— 详情页脚本
 * JS 效果：URL 传参（location.search + URLSearchParams 解析 id）、本地存储（收藏 / 浏览历史）
 * 数据驱动渲染：详情接口 + 评论接口 + 相关推荐
 */
(function () {
  /* ========== URL 传参取 id ========== */
  const zhao_params = new URLSearchParams(location.search);
  const zhao_id = Number(zhao_params.get('id'));
  console.log('详情页 URL 参数 id =', zhao_id);
  if (!zhao_id) {
    document.getElementById('zhaoDetailLoading').textContent = '缺少 id 参数，请从列表页进入（如 detail.html?id=1）';
    return;
  }

  const zhao_favs = zhao_store.zhao_get('zhao_favs', []); // 收藏：本地存储

  /* ========== 详情渲染 ========== */
  async function zhao_loadDetail() {
    try {
      const zhao_ret = await zhao_api(`/content/detail?id=${zhao_id}`);
      if (zhao_ret.code !== 0) throw new Error(zhao_ret.msg);
      const zhao_c = zhao_ret.data;
      document.title = zhao_c.zhao_title + ' - 故宫文旅';
      document.getElementById('zhaoDetailImg').src = zhao_c.zhao_image;
      document.getElementById('zhaoDetailTag').textContent = zhao_c.zhao_category_name || '故宫文化';
      document.getElementById('zhaoDetailTitle').textContent = zhao_c.zhao_title;
      document.getElementById('zhaoDetailAuthor').textContent = zhao_c.zhao_author;
      document.getElementById('zhaoDetailTime').textContent = zhao_formatTime(zhao_c.zhao_created_at);
      document.getElementById('zhaoDetailViews').textContent = zhao_c.zhao_views;
      document.getElementById('zhaoDetailLikes').textContent = zhao_c.zhao_likes;
      document.getElementById('zhaoDetailText').textContent = zhao_c.zhao_detail;
      document.getElementById('zhaoDetailLoading').style.display = 'none';
      document.getElementById('zhaoDetailBox').style.display = 'block';

      // 记录浏览历史（本地存储，个人中心展示）
      const zhao_hist = zhao_store.zhao_get('zhao_history', []);
      const zhao_idx = zhao_hist.findIndex(h => h.id === zhao_c.id);
      if (zhao_idx > -1) zhao_hist.splice(zhao_idx, 1);
      zhao_hist.unshift({ id: zhao_c.id, title: zhao_c.zhao_title, time: Date.now() });
      zhao_store.zhao_set('zhao_history', zhao_hist.slice(0, 20));
      console.log('浏览历史已保存（本地存储）');

      // 收藏按钮状态
      zhao_syncFav();
      // 相关推荐：同分类其它内容
      zhao_loadRelated(zhao_c.zhao_category_id);
    } catch (zhao_e) {
      console.error('详情加载失败：', zhao_e);
      document.getElementById('zhaoDetailLoading').textContent = '详情加载失败：' + zhao_e.message;
    }
  }

  /* ========== 相关推荐 ========== */
  async function zhao_loadRelated(zhao_catId) {
    try {
      const zhao_ret = await zhao_api(`/content/list?page=1&size=3&cat=${zhao_catId}&recommend=0`);
      if (zhao_ret.code !== 0) return;
      const zhao_list = zhao_ret.data.list.filter(zhao_c => zhao_c.id !== zhao_id).slice(0, 3);
      document.getElementById('zhaoRelatedCards').innerHTML = zhao_list.map(zhao_c => `
        <a class="zhao_card zhao_fadeUpAnim" href="detail.html?id=${zhao_c.id}">
          <div class="zhao_cardImg"><img src="${zhao_c.zhao_image}" alt="${zhao_c.zhao_title}"></div>
          <div class="zhao_cardBody">
            <span class="zhao_cardTitle">${zhao_c.zhao_title}</span>
            <span class="zhao_cardSummary">${zhao_c.zhao_summary}</span>
          </div>
        </a>`).join('') || '<div class="zhao_empty">暂无相关推荐</div>';
    } catch (zhao_e) { console.error('相关推荐加载失败：', zhao_e); }
  }

  /* ========== 点赞（需登录，接口鉴权） ========== */
  document.getElementById('zhaoLikeBtn').addEventListener('click', async () => {
    try {
      const zhao_ret = await zhao_api(`/content/like/${zhao_id}`, { method: 'POST' });
      if (zhao_ret.code === 0) {
        zhao_toast('点赞成功，感谢支持！');
        document.getElementById('zhaoDetailLikes').textContent =
          Number(document.getElementById('zhaoDetailLikes').textContent) + 1;
      } else {
        zhao_toast(zhao_ret.msg);
      }
    } catch (zhao_e) { console.error('点赞失败：', zhao_e); }
  });

  /* ========== 收藏（本地存储） ========== */
  function zhao_syncFav() {
    const zhao_btn = document.getElementById('zhaoFavBtn');
    const zhao_on = zhao_favs.includes(zhao_id);
    zhao_btn.classList.toggle('zhao_liked', zhao_on);
    zhao_btn.innerHTML = `<i class="zhao_iconfont">&#xe600;</i>${zhao_on ? '已收藏' : '收藏'}`;
  }
  document.getElementById('zhaoFavBtn').addEventListener('click', () => {
    const zhao_idx = zhao_favs.indexOf(zhao_id);
    if (zhao_idx > -1) { zhao_favs.splice(zhao_idx, 1); zhao_toast('已取消收藏'); }
    else { zhao_favs.push(zhao_id); zhao_toast('收藏成功，可在个人中心查看'); }
    zhao_store.zhao_set('zhao_favs', zhao_favs);
    zhao_syncFav();
    console.log('当前收藏：', zhao_favs);
  });

  /* ========== 评分星（表单交互） ========== */
  let zhao_rating = 5;
  const zhao_starsBox = document.getElementById('zhaoCmtStars');
  zhao_starsBox.querySelectorAll('i').forEach((zhao_star, zhao_i) => {
    zhao_star.addEventListener('click', () => {
      zhao_rating = zhao_i + 1;
      zhao_starsBox.querySelectorAll('i').forEach((s, k) => s.classList.toggle('zhao_on', k < zhao_rating));
      console.log('评分：', zhao_rating, '星');
    });
  });

  /* ========== 评论列表 + 发表评论 ========== */
  async function zhao_loadComments() {
    try {
      const zhao_ret = await zhao_api(`/comment/list?content_id=${zhao_id}&page=1&size=20`);
      if (zhao_ret.code !== 0) throw new Error(zhao_ret.msg);
      const zhao_list = zhao_ret.data.list;
      document.getElementById('zhaoCmtList').innerHTML = zhao_list.length
        ? zhao_list.map(zhao_c => `
          <div class="zhao_commentItem">
            <span class="zhao_cAvatar">${(zhao_c.zhao_username || '客').slice(0, 1)}</span>
            <div class="zhao_commentInfo">
              <b>${zhao_c.zhao_username}</b><time>${zhao_formatTime(zhao_c.zhao_created_at)}</time>
              <span class="zhao_cStars">${'★'.repeat(zhao_c.zhao_rating)}</span>
              <p>${zhao_c.zhao_content}</p>
            </div>
          </div>`).join('')
        : '<div class="zhao_empty">还没有评论，快来抢沙发～</div>';
    } catch (zhao_e) {
      console.error('评论加载失败：', zhao_e);
      document.getElementById('zhaoCmtList').innerHTML = '<div class="zhao_empty">评论加载失败</div>';
    }
  }

  document.getElementById('zhaoCmtBtn').addEventListener('click', async () => {
    const zhao_content = document.getElementById('zhaoCmtInput').value.trim();
    if (!zhao_getToken()) { zhao_toast('请先登录后再评论'); setTimeout(() => location.href = 'login.html', 800); return; }
    if (zhao_content.length < 2) { zhao_toast('评论内容至少 2 个字'); return; }
    try {
      const zhao_ret = await zhao_api('/comment', {
        method: 'POST',
        body: JSON.stringify({ content_id: zhao_id, content: zhao_content, rating: zhao_rating })
      });
      if (zhao_ret.code === 0) {
        zhao_toast(zhao_ret.msg);
        document.getElementById('zhaoCmtInput').value = '';
      } else {
        zhao_toast(zhao_ret.msg);
      }
    } catch (zhao_e) { console.error('评论失败：', zhao_e); }
  });

  zhao_loadDetail();
  zhao_loadComments();
})();
