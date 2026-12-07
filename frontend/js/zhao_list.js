/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * zhao_list.js —— 列表页脚本
 * JS 效果3：搜索过滤（关键词 input 回车 / 点击筛选）
 * 数据驱动渲染：分类筛选 + 分页
 */
(function () {
  const zhao_catBox = document.getElementById('zhaoCatList');
  const zhao_cardsBox = document.getElementById('zhaoListCards');
  const zhao_pager = document.getElementById('zhaoPager');
  const zhao_kwInput = document.getElementById('zhaoListKw');

  const zhao_state = { cat: 0, kw: '', page: 1, size: 9, total: 0 };

  /* ---------- 分类侧栏渲染 ---------- */
  async function zhao_loadCats() {
    try {
      const zhao_ret = await zhao_api('/category/list');
      if (zhao_ret.code !== 0) throw new Error(zhao_ret.msg);
      let zhao_html = `<div class="zhao_catItem zhao_on" data-zhao-cat="0"><i class="zhao_iconfont">&#xe600;</i>全部内容</div>`;
      zhao_ret.data.list.forEach(zhao_c => {
        zhao_html += `<div class="zhao_catItem" data-zhao-cat="${zhao_c.id}"><i class="zhao_iconfont">&#xe604;</i>${zhao_c.zhao_name}</div>`;
      });
      zhao_catBox.innerHTML = zhao_html;
      zhao_catBox.querySelectorAll('.zhao_catItem').forEach(zhao_el => {
        zhao_el.addEventListener('click', () => {
          zhao_catBox.querySelectorAll('.zhao_catItem').forEach(x => x.classList.remove('zhao_on'));
          zhao_el.classList.add('zhao_on');
          zhao_state.cat = Number(zhao_el.dataset.zhaoCat);
          zhao_state.page = 1;
          zhao_loadList();
        });
      });
    } catch (zhao_e) {
      console.error('分类加载失败：', zhao_e);
      zhao_catBox.innerHTML = '<div class="zhao_empty">分类加载失败</div>';
    }
  }

  /* ---------- 列表渲染 ---------- */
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
        </div>
      </div>
    </a>`;
  }

  async function zhao_loadList() {
    zhao_cardsBox.innerHTML = '<div class="zhao_loading">内容加载中……</div>';
    try {
      // 有关键词走搜索接口，否则走列表接口
      const zhao_q = `page=${zhao_state.page}&size=${zhao_state.size}&cat=${zhao_state.cat}`;
      const zhao_ret = zhao_state.kw
        ? await zhao_api(`/content/search?kw=${encodeURIComponent(zhao_state.kw)}&` + zhao_q)
        : await zhao_api(`/content/list?recommend=0&` + zhao_q);
      if (zhao_ret.code !== 0) throw new Error(zhao_ret.msg);
      zhao_state.total = zhao_ret.data.total;
      const zhao_list = zhao_ret.data.list;
      zhao_cardsBox.innerHTML = zhao_list.length
        ? zhao_list.map(zhao_cardHtml).join('')
        : '<div class="zhao_empty">没有匹配的内容，换个关键词试试～</div>';
      zhao_renderPager();
    } catch (zhao_e) {
      console.error('列表加载失败：', zhao_e);
      zhao_cardsBox.innerHTML = '<div class="zhao_empty">内容加载失败，请确认后端服务已启动</div>';
    }
  }

  /* ---------- 分页 ---------- */
  function zhao_renderPager() {
    const zhao_pages = Math.max(1, Math.ceil(zhao_state.total / zhao_state.size));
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
        zhao_loadList();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
    console.log('分页渲染完成：共', zhao_pages, '页 /', zhao_state.total, '条');
  }

  /* ---------- 搜索过滤（input + 回车 / 按钮点击） ---------- */
  function zhao_doFilter() {
    zhao_state.kw = zhao_kwInput.value.trim();
    zhao_state.page = 1;
    console.log('列表过滤：', zhao_state.kw || '（空）');
    zhao_loadList();
  }
  document.getElementById('zhaoListSearchBtn').addEventListener('click', zhao_doFilter);
  zhao_kwInput.addEventListener('keydown', zhao_e => { if (zhao_e.key === 'Enter') zhao_doFilter(); });

  zhao_loadCats();
  zhao_loadList();
})();
