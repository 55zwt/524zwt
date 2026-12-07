/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * zhao_search.js —— 搜索页脚本
 * JS 效果：搜索过滤（接口关键词检索）+ 本地存储（搜索历史）+ 分页
 */
(function () {
  const zhao_kwInput = document.getElementById('zhaoSearchKw');
  const zhao_cardsBox = document.getElementById('zhaoSearchCards');
  const zhao_pager = document.getElementById('zhaoPager');
  const zhao_histBox = document.getElementById('zhaoSearchHist');
  const zhao_state = { kw: '', page: 1, size: 9, total: 0 };

  /* ---------- 搜索历史（本地存储） ---------- */
  function zhao_getHist() { return zhao_store.zhao_get('zhao_search_hist', []); }
  function zhao_saveHist(zhao_kw) {
    let zhao_hist = zhao_getHist();
    zhao_hist = zhao_hist.filter(zhao_k => zhao_k !== zhao_kw);
    zhao_hist.unshift(zhao_kw);
    zhao_store.zhao_set('zhao_search_hist', zhao_hist.slice(0, 8));
    zhao_renderHist();
  }
  function zhao_renderHist() {
    const zhao_hist = zhao_getHist();
    zhao_histBox.innerHTML = zhao_hist.length
      ? zhao_hist.map(k => `<span data-zhao-kw="${k}">${k}</span>`).join('')
      : '<span class="zhao_empty" style="background:none">暂无搜索记录</span>';
    zhao_histBox.querySelectorAll('span[data-zhao-kw]').forEach(zhao_el => {
      zhao_el.addEventListener('click', () => {
        zhao_kwInput.value = zhao_el.dataset.zhaoKw;
        zhao_doSearch();
      });
    });
  }
  document.getElementById('zhaoClearSearchHist').addEventListener('click', () => {
    zhao_store.zhao_remove('zhao_search_hist');
    zhao_renderHist();
    zhao_toast('搜索历史已清空');
  });

  /* ---------- 搜索执行 ---------- */
  function zhao_cardHtml(zhao_c) {
    return `<a class="zhao_card zhao_fadeUpAnim" href="detail.html?id=${zhao_c.id}">
      <div class="zhao_cardImg"><img src="${zhao_c.zhao_image}" alt="${zhao_c.zhao_title}"></div>
      <div class="zhao_cardBody">
        <span class="zhao_cardTag">${zhao_c.zhao_category_name || '故宫文化'}</span>
        <span class="zhao_cardTitle">${zhao_c.zhao_title}</span>
        <span class="zhao_cardSummary">${zhao_c.zhao_summary}</span>
        <div class="zhao_cardMeta">
          <span><i class="zhao_iconfont">&#xe604;</i>${zhao_c.zhao_views} 浏览</span>
          <span>${(zhao_c.zhao_created_at || '').slice(0, 10)}</span>
        </div>
      </div>
    </a>`;
  }

  async function zhao_doSearch() {
    zhao_state.kw = zhao_kwInput.value.trim();
    if (!zhao_state.kw) { zhao_toast('请输入搜索关键词'); return; }
    zhao_saveHist(zhao_state.kw);
    zhao_cardsBox.innerHTML = '<div class="zhao_loading">正在搜索……</div>';
    try {
      const zhao_ret = await zhao_api(`/content/search?kw=${encodeURIComponent(zhao_state.kw)}&page=${zhao_state.page}&size=${zhao_state.size}`);
      if (zhao_ret.code !== 0) throw new Error(zhao_ret.msg);
      zhao_state.total = zhao_ret.data.total;
      const zhao_list = zhao_ret.data.list;
      zhao_cardsBox.innerHTML = zhao_list.length
        ? zhao_list.map(zhao_cardHtml).join('')
        : `<div class="zhao_empty" style="grid-column:1/-1;text-align:center;padding:40px 0">未找到与「${zhao_state.kw}」相关的内容</div>`;
      zhao_renderPager();
    } catch (zhao_e) {
      console.error('搜索失败：', zhao_e);
      zhao_cardsBox.innerHTML = '<div class="zhao_empty" style="grid-column:1/-1;text-align:center;padding:40px 0">搜索失败，请确认后端服务已启动</div>';
    }
  }

  /* ---------- 分页 ---------- */
  function zhao_renderPager() {
    const zhao_pages = Math.max(1, Math.ceil(zhao_state.total / zhao_state.size));
    if (zhao_pages <= 1) { zhao_pager.innerHTML = ''; return; }
    let zhao_html = `<button ${zhao_state.page <= 1 ? 'disabled' : ''} data-zhao-go="prev">上一页</button>`;
    for (let i = 1; i <= zhao_pages; i++) {
      zhao_html += `<button class="${i === zhao_state.page ? 'zhao_on' : ''}" data-zhao-go="${i}">${i}</button>`;
    }
    zhao_html += `<button ${zhao_state.page >= zhao_pages ? 'disabled' : ''} data-zhao-go="next">下一页</button>`;
    zhao_pager.innerHTML = zhao_html;
    zhao_pager.querySelectorAll('button').forEach(zhao_btn => {
      zhao_btn.addEventListener('click', () => {
        const zhao_go = zhao_btn.dataset.zhaoGo;
        if (zhao_go === 'prev') zhao_state.page--;
        else if (zhao_go === 'next') zhao_state.page++;
        else zhao_state.page = Number(zhao_go);
        zhao_doSearch();
      });
    });
  }

  document.getElementById('zhaoSearchBtn').addEventListener('click', () => { zhao_state.page = 1; zhao_doSearch(); });
  zhao_kwInput.addEventListener('keydown', zhao_e => {
    if (zhao_e.key === 'Enter') { zhao_state.page = 1; zhao_doSearch(); }
  });

  // 支持 ?kw= 直接进入搜索（来自页头或其它页面）
  const zhao_urlKw = new URLSearchParams(location.search).get('kw');
  if (zhao_urlKw) {
    zhao_kwInput.value = zhao_urlKw;
    zhao_doSearch();
  }
  zhao_renderHist();
})();
