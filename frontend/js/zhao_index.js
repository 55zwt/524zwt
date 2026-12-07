/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * zhao_index.js —— 首页脚本
 * JS 效果1：轮播图（自动播放 + 指示点 + 左右箭头）
 * JS 效果2：tab 选项卡（分类内容切换）
 * JS 效果7：数据驱动渲染（fetch 接口渲染推荐卡片）
 */
(function () {
  /* ========== 轮播图 ========== */
  const zhao_slides = document.querySelectorAll('#zhaoBanner .zhao_bannerSlide');
  const zhao_dotsBox = document.getElementById('zhaoBannerDots');
  let zhao_cur = 0, zhao_timer = null;

  zhao_slides.forEach((_, i) => {
    const zhao_dot = document.createElement('span');
    if (i === 0) zhao_dot.classList.add('zhao_on');
    zhao_dot.addEventListener('click', () => { zhao_show(i); zhao_play(); });
    zhao_dotsBox.appendChild(zhao_dot);
  });
  const zhao_dots = zhao_dotsBox.querySelectorAll('span');

  function zhao_show(zhao_i) {
    zhao_cur = (zhao_i + zhao_slides.length) % zhao_slides.length;
    zhao_slides.forEach((s, k) => s.classList.toggle('zhao_on', k === zhao_cur));
    zhao_dots.forEach((d, k) => d.classList.toggle('zhao_on', k === zhao_cur));
    console.log('轮播切换到第', zhao_cur + 1, '张');
  }
  function zhao_play() {
    clearInterval(zhao_timer);
    zhao_timer = setInterval(() => zhao_show(zhao_cur + 1), 4000); // 自动播放 4s
  }
  document.getElementById('zhaoBannerPrev').addEventListener('click', () => { zhao_show(zhao_cur - 1); zhao_play(); });
  document.getElementById('zhaoBannerNext').addEventListener('click', () => { zhao_show(zhao_cur + 1); zhao_play(); });
  zhao_play();

  /* ========== tab 选项卡 + 数据驱动渲染 ========== */
  const zhao_cardsBox = document.getElementById('zhaoTabCards');
  const zhao_tabs = document.querySelectorAll('#zhaoTabs .zhao_tabItem');

  function zhao_cardHtml(zhao_c) {
    return `<a class="zhao_card zhao_fadeUpAnim" href="detail.html?id=${zhao_c.id}">
      <div class="zhao_cardImg"><img src="${zhao_c.zhao_image}" alt="${zhao_c.zhao_title}"></div>
      <div class="zhao_cardBody">
        <span class="zhao_cardTag">${zhao_c.zhao_category_name || '故宫文化'}</span>
        <span class="zhao_cardTitle">${zhao_c.zhao_title}</span>
        <span class="zhao_cardSummary">${zhao_c.zhao_summary}</span>
        <div class="zhao_cardMeta">
          <span><i class="zhao_iconfont">&#xe604;</i>${zhao_c.zhao_views} 浏览</span>
          <span><i class="zhao_iconfont">&#xe605;</i>${zhao_c.zhao_likes}</span>
          <span>${(zhao_c.zhao_created_at || '').slice(0, 10)}</span>
        </div>
      </div>
    </a>`;
  }

  async function zhao_loadTab(zhao_cat) {
    zhao_cardsBox.innerHTML = '<div class="zhao_loading">内容加载中……</div>';
    try {
      const zhao_ret = await zhao_api(`/content/list?page=1&size=6&cat=${zhao_cat}&recommend=${zhao_cat === 0 ? 1 : 0}`);
      if (zhao_ret.code !== 0) throw new Error(zhao_ret.msg);
      const zhao_list = zhao_ret.data.list;
      zhao_cardsBox.innerHTML = zhao_list.length
        ? zhao_list.map(zhao_cardHtml).join('')
        : '<div class="zhao_empty">该分类暂无内容</div>';
    } catch (zhao_e) {
      console.error('首页内容加载失败：', zhao_e);
      zhao_cardsBox.innerHTML = '<div class="zhao_empty">内容加载失败，请确认后端服务已启动（node app.js，端口 524）</div>';
    }
  }

  zhao_tabs.forEach(zhao_tab => {
    zhao_tab.addEventListener('click', () => {
      zhao_tabs.forEach(t => t.classList.remove('zhao_on'));
      zhao_tab.classList.add('zhao_on');
      zhao_loadTab(zhao_tab.dataset.zhaoCat);
    });
  });
  zhao_loadTab(0);
})();
