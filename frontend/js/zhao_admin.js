/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * zhao_admin.js —— 后台管理页脚本
 * 页面鉴权：token 校验 + admin 角色，不满足跳转登录页
 * 仪表盘：ECharts 图表，数据全部来自 /admin/stat/overview 统计接口（不写死）
 * 4 个实体（内容/分类/用户/评论）统一实现：列表 + 搜索 + 分页 + 新增 + 编辑 + 删除
 */
(function () {
  /* ========== 页面鉴权 ========== */
  const zhao_user = zhao_getUser();
  if (!zhao_getToken() || !zhao_user) {
    console.warn('后台需要登录，跳转登录页');
    location.href = 'login.html?from=admin.html';
    return;
  }
  if (zhao_user.role !== 'admin') {
    console.error('当前用户不是管理员：', zhao_user);
    alert('您不是管理员，无权访问后台');
    location.href = 'index.html';
    return;
  }
  document.getElementById('zhaoAdminUser').innerHTML =
    '<span class="zhao_avatar">' + (zhao_user.nickname || zhao_user.username).slice(0, 1) + '</span>' +
    '<a href="profile.html">' + (zhao_user.nickname || zhao_user.username) + '</a>' +
    '<a href="javascript:;" id="zhaoAdminLogout">退出</a>';
  document.getElementById('zhaoAdminLogout').addEventListener('click', () => {
    zhao_logout();
    location.href = 'index.html';
  });

  /* ========== 视图切换 ========== */
  const zhao_views = document.querySelectorAll('.zhao_adminSide a');
  zhao_views.forEach(zhao_a => {
    zhao_a.addEventListener('click', () => {
      zhao_views.forEach(x => x.classList.remove('zhao_on'));
      zhao_a.classList.add('zhao_on');
      const zhao_view = zhao_a.dataset.zhaoView;
      document.getElementById('zhaoViewDash').style.display = zhao_view === 'dash' ? 'block' : 'none';
      document.getElementById('zhaoViewEntity').style.display = zhao_view === 'dash' ? 'none' : 'block';
      console.log('后台切换视图：', zhao_view);
      if (zhao_view === 'dash') zhao_loadStat();
      else zhao_enterEntity(zhao_view);
    });
  });

  /* ========== 仪表盘（ECharts + 统计接口真实数据） ========== */
  const zhao_charts = {};
  function zhao_initChart(zhao_domId) {
    if (!zhao_charts[zhao_domId]) zhao_charts[zhao_domId] = echarts.init(document.getElementById(zhao_domId));
    return zhao_charts[zhao_domId];
  }

  async function zhao_loadStat() {
    try {
      const zhao_ret = await zhao_api('/admin/stat/overview');
      if (zhao_ret.code !== 0) throw new Error(zhao_ret.msg);
      const zhao_d = zhao_ret.data;
      // 指标卡片
      document.getElementById('zhaoStContent').textContent = zhao_d.zhao_counts.zhao_content_total;
      document.getElementById('zhaoStCategory').textContent = zhao_d.zhao_counts.zhao_category_total;
      document.getElementById('zhaoStUser').textContent = zhao_d.zhao_counts.zhao_user_total;
      document.getElementById('zhaoStComment').textContent = zhao_d.zhao_counts.zhao_comment_total;
      // 图1：各分类内容数量（柱状图）
      zhao_initChart('zhaoChartCat').setOption({
        tooltip: { trigger: 'axis' },
        grid: { left: 40, right: 20, bottom: 60 },
        xAxis: { type: 'category', data: zhao_d.zhao_byCategory.map(x => x.zhao_name), axisLabel: { rotate: 30 } },
        yAxis: { type: 'value', minInterval: 1 },
        series: [{ type: 'bar', data: zhao_d.zhao_byCategory.map(x => x.zhao_count), itemStyle: { color: '#9d3232' }, barWidth: 22 }]
      });
      // 图2：近 7 天新增（折线图）
      zhao_initChart('zhaoChartLine').setOption({
        tooltip: { trigger: 'axis' },
        grid: { left: 40, right: 20, bottom: 50 },
        xAxis: { type: 'category', data: zhao_d.zhao_last7Days.map(x => x.zhao_date.slice(5)) },
        yAxis: { type: 'value', minInterval: 1 },
        series: [{ type: 'line', data: zhao_d.zhao_last7Days.map(x => x.zhao_count), smooth: true, areaStyle: { opacity: 0.15 }, itemStyle: { color: '#9d3232' }, lineStyle: { width: 3 } }]
      });
      // 图3：浏览量 TOP5（横向柱状图）
      zhao_initChart('zhaoChartTop').setOption({
        tooltip: { trigger: 'axis' },
        grid: { left: 170, right: 30 },
        xAxis: { type: 'value' },
        yAxis: { type: 'category', data: zhao_d.zhao_topViews.map(x => x.zhao_title).reverse(), axisLabel: { width: 150, overflow: 'truncate' } },
        series: [{ type: 'bar', data: zhao_d.zhao_topViews.map(x => x.zhao_views).reverse(), itemStyle: { color: '#c9a227' }, barWidth: 16 }]
      });
      // 图4：评论评分分布（饼图）
      zhao_initChart('zhaoChartPie').setOption({
        tooltip: { trigger: 'item' },
        legend: { bottom: 0 },
        series: [{
          type: 'pie', radius: ['38%', '62%'],
          data: zhao_d.zhao_ratingDist.map(x => ({ name: x.zhao_rating + ' 星', value: x.zhao_count })),
          color: ['#d9534f', '#e8a33d', '#c9a227', '#7bb26e', '#2f7d4f']
        }]
      });
      console.log('仪表盘统计加载成功：', zhao_d.zhao_counts);
    } catch (zhao_e) {
      console.error('统计数据加载失败：', zhao_e);
      zhao_toast('统计数据加载失败');
    }
  }
  document.getElementById('zhaoDashRefresh').addEventListener('click', zhao_loadStat);
  window.addEventListener('resize', () => Object.values(zhao_charts).forEach(zhao_c => zhao_c.resize()));

  /* ========== 实体管理（通用 CRUD） ========== */
  const zhao_entityCfg = {
    content: {
      title: '内容管理（对应前台列表页与详情页）',
      cols: [
        { key: 'id', label: 'ID', width: 60 },
        { key: 'zhao_title', label: '标题', td: 'title' },
        { key: 'zhao_category_id', label: '分类ID', width: 76 },
        { key: 'zhao_author', label: '作者', width: 110 },
        { key: 'zhao_views', label: '浏览', width: 70 },
        { key: 'zhao_likes', label: '点赞', width: 70 },
        { key: 'zhao_created_at', label: '发布时间', fmt: zhao_formatTime, width: 150 },
        { key: 'zhao_status', label: '状态', tag: true, width: 76 }
      ],
      form: [
        { key: 'zhao_title', label: '标题', type: 'text', required: true },
        { key: 'zhao_category_id', label: '分类ID(1-8)', type: 'number', required: true },
        { key: 'zhao_author', label: '作者', type: 'text' },
        { key: 'zhao_image', label: '封面图路径', type: 'text', ph: 'images/zhao_c01.svg' },
        { key: 'zhao_summary', label: '摘要（列表页展示）', type: 'textarea', full: true },
        { key: 'zhao_detail', label: '详情正文（详情页展示）', type: 'textarea', full: true },
        { key: 'zhao_is_recommend', label: '首页推荐', type: 'select', opts: [[1, '推荐'], [0, '不推荐']] },
        { key: 'zhao_status', label: '状态', type: 'select', opts: [[1, '上架'], [0, '下架']] }
      ]
    },
    category: {
      title: '分类管理（对应前台栏目导航）',
      cols: [
        { key: 'id', label: 'ID', width: 60 },
        { key: 'zhao_name', label: '分类名称', width: 140 },
        { key: 'zhao_code', label: '分类编码', width: 120 },
        { key: 'zhao_desc', label: '描述' },
        { key: 'zhao_sort', label: '排序', width: 70 },
        { key: 'zhao_created_at', label: '创建时间', fmt: zhao_formatTime, width: 150 },
        { key: 'zhao_status', label: '状态', tag: true, width: 76 }
      ],
      form: [
        { key: 'zhao_name', label: '分类名称', type: 'text', required: true },
        { key: 'zhao_code', label: '分类编码', type: 'text', required: true },
        { key: 'zhao_desc', label: '描述', type: 'text', full: true },
        { key: 'zhao_sort', label: '排序权重', type: 'number' },
        { key: 'zhao_status', label: '状态', type: 'select', opts: [[1, '启用'], [0, '停用']] }
      ]
    },
    user: {
      title: '用户管理（对应前台登录注册与个人中心）',
      cols: [
        { key: 'id', label: 'ID', width: 60 },
        { key: 'zhao_username', label: '用户名', width: 130 },
        { key: 'zhao_nickname', label: '昵称', width: 120 },
        { key: 'zhao_email', label: '邮箱', width: 170 },
        { key: 'zhao_role', label: '角色', width: 90 },
        { key: 'zhao_created_at', label: '注册时间', fmt: zhao_formatTime, width: 150 },
        { key: 'zhao_status', label: '状态', tag: true, width: 76 }
      ],
      form: [
        { key: 'zhao_username', label: '用户名', type: 'text', required: true },
        { key: 'zhao_password', label: '密码（留空则不修改，新增默认 123456）', type: 'text' },
        { key: 'zhao_nickname', label: '昵称', type: 'text' },
        { key: 'zhao_email', label: '邮箱', type: 'text' },
        { key: 'zhao_role', label: '角色', type: 'select', opts: [['user', '普通用户'], ['admin', '管理员']] },
        { key: 'zhao_status', label: '状态', type: 'select', opts: [[1, '正常'], [0, '禁用']] }
      ]
    },
    comment: {
      title: '评论管理（对应前台详情页评论区）',
      cols: [
        { key: 'id', label: 'ID', width: 60 },
        { key: 'zhao_content_id', label: '内容ID', width: 80 },
        { key: 'zhao_username', label: '评论人', width: 110 },
        { key: 'zhao_content', label: '评论内容', td: 'title' },
        { key: 'zhao_rating', label: '评分', width: 66 },
        { key: 'zhao_created_at', label: '评论时间', fmt: zhao_formatTime, width: 150 },
        { key: 'zhao_status', label: '状态', tag: true, width: 76 }
      ],
      form: [
        { key: 'zhao_content_id', label: '内容ID', type: 'number', required: true },
        { key: 'zhao_username', label: '评论人昵称', type: 'text' },
        { key: 'zhao_content', label: '评论内容', type: 'textarea', full: true, required: true },
        { key: 'zhao_rating', label: '评分(1-5)', type: 'number' },
        { key: 'zhao_status', label: '状态', type: 'select', opts: [[1, '通过'], [0, '待审核']] }
      ]
    }
  };

  let zhao_entity = 'content';
  let zhao_page = 1;
  const zhao_size = 8;
  let zhao_kw = '';

  function zhao_enterEntity(zhao_e) {
    zhao_entity = zhao_e;
    zhao_page = 1;
    zhao_kw = '';
    document.getElementById('zhaoAdminKw').value = '';
    document.getElementById('zhaoEntityTitle').textContent = zhao_entityCfg[zhao_entity].title;
    zhao_loadTable();
  }

  async function zhao_loadTable() {
    const zhao_cfg = zhao_entityCfg[zhao_entity];
    // 表头
    document.getElementById('zhaoAdminThead').innerHTML =
      '<tr>' + zhao_cfg.cols.map(c => `<th style="width:${c.width || 'auto'}px">${c.label}</th>`).join('') + '<th style="width:130px">操作</th></tr>';
    document.getElementById('zhaoAdminTbody').innerHTML = '<tr><td class="zhao_loading" colspan="9">加载中……</td></tr>';
    try {
      const zhao_ret = await zhao_api(`/admin/${zhao_entity}/list?page=${zhao_page}&size=${zhao_size}&kw=${encodeURIComponent(zhao_kw)}`);
      if (zhao_ret.code !== 0) throw new Error(zhao_ret.msg);
      const zhao_rows = zhao_ret.data.list;
      const zhao_total = zhao_ret.data.total;
      document.getElementById('zhaoAdminTbody').innerHTML = zhao_rows.length
        ? zhao_rows.map(zhao_r => '<tr>' + zhao_cfg.cols.map(zhao_c => {
            let zhao_val = zhao_r[zhao_c.key];
            if (zhao_c.fmt) zhao_val = zhao_c.fmt(zhao_val);
            if (zhao_c.tag) zhao_val = `<span class="zhao_statusTag ${Number(zhao_val) === 1 ? 'zhao_ok' : 'zhao_off'}">${Number(zhao_val) === 1 ? '启用' : '停用'}</span>`;
            if (zhao_c.td === 'title') return `<td class="zhao_tdTitle" title="${String(zhao_val).replace(/"/g, '&quot;')}">${zhao_val}</td>`;
            return `<td>${zhao_val}</td>`;
          }).join('') +
          `<td class="zhao_tdOps">
            <button class="zhao_edit" data-zhao-id="${zhao_r.id}">编辑</button>
            <button class="zhao_del" data-zhao-id="${zhao_r.id}">删除</button>
          </td></tr>`).join('')
        : `<tr><td class="zhao_empty" colspan="9">没有匹配的记录</td></tr>`;
      // 编辑 / 删除事件
      document.querySelectorAll('.zhao_tdOps .zhao_edit').forEach(zhao_btn => {
        zhao_btn.addEventListener('click', () => zhao_openModal(zhao_rows.find(r => r.id === Number(zhao_btn.dataset.zhaoId))));
      });
      document.querySelectorAll('.zhao_tdOps .zhao_del').forEach(zhao_btn => {
        zhao_btn.addEventListener('click', async () => {
          if (!confirm('确认删除该条记录？删除后不可恢复。')) return;
          try {
            const zhao_ret2 = await zhao_api(`/admin/${zhao_entity}/${zhao_btn.dataset.zhaoId}`, { method: 'DELETE' });
            console.log('删除结果：', zhao_ret2);
            if (zhao_ret2.code === 0) { zhao_toast('删除成功'); zhao_loadTable(); }
            else zhao_toast(zhao_ret2.msg);
          } catch (zhao_e2) { console.error('删除失败：', zhao_e2); }
        });
      });
      zhao_renderPager(zhao_total);
    } catch (zhao_e) {
      console.error('后台列表加载失败：', zhao_e);
      document.getElementById('zhaoAdminTbody').innerHTML = '<tr><td class="zhao_empty" colspan="9">加载失败：' + zhao_e.message + '</td></tr>';
    }
  }

  function zhao_renderPager(zhao_total) {
    const zhao_pages = Math.max(1, Math.ceil(zhao_total / zhao_size));
    let zhao_html = `<button ${zhao_page <= 1 ? 'disabled' : ''} data-zhao-go="prev">上一页</button>`;
    for (let i = 1; i <= zhao_pages; i++) zhao_html += `<button class="${i === zhao_page ? 'zhao_on' : ''}" data-zhao-go="${i}">${i}</button>`;
    zhao_html += `<button ${zhao_page >= zhao_pages ? 'disabled' : ''} data-zhao-go="next">下一页</button>`;
    const zhao_pager = document.getElementById('zhaoAdminPager');
    zhao_pager.innerHTML = zhao_html;
    zhao_pager.querySelectorAll('button').forEach(zhao_btn => {
      zhao_btn.addEventListener('click', () => {
        const zhao_go = zhao_btn.dataset.zhaoGo;
        if (zhao_go === 'prev') zhao_page--;
        else if (zhao_go === 'next') zhao_page++;
        else zhao_page = Number(zhao_go);
        zhao_loadTable();
      });
    });
  }

  /* ---------- 搜索 ---------- */
  function zhao_doSearch() {
    zhao_kw = document.getElementById('zhaoAdminKw').value.trim();
    zhao_page = 1;
    console.log('后台搜索：', zhao_entity, zhao_kw || '（空）');
    zhao_loadTable();
  }
  document.getElementById('zhaoAdminSearchBtn').addEventListener('click', zhao_doSearch);
  document.getElementById('zhaoAdminKw').addEventListener('keydown', zhao_e => { if (zhao_e.key === 'Enter') zhao_doSearch(); });

  /* ---------- 新增 / 编辑弹窗 ---------- */
  const zhao_mask = document.getElementById('zhaoModalMask');
  let zhao_editing = null; // null=新增，否则为编辑中的原记录

  function zhao_openModal(zhao_row) {
    zhao_editing = zhao_row || null;
    const zhao_cfg = zhao_entityCfg[zhao_entity];
    document.getElementById('zhaoModalTitle').textContent = zhao_editing
      ? `${zhao_cfg.title.split('（')[0]} · 编辑 #${zhao_editing.id}`
      : `${zhao_cfg.title.split('（')[0]} · 新增`;
    document.getElementById('zhaoModalForm').innerHTML =
      '<div class="zhao_formGrid2">' + zhao_cfg.form.map(zhao_f => {
        const zhao_val = zhao_editing ? (zhao_editing[zhao_f.key] ?? '') : (zhao_f.type === 'select' && zhao_f.opts ? zhao_f.opts[0][0] : '');
        const zhao_ph = zhao_f.ph ? `placeholder="${zhao_f.ph}"` : '';
        const zhao_req = zhao_f.required ? `<div class="zhao_formErr" id="zhaoErr_${zhao_f.key}"></div>` : '';
        if (zhao_f.type === 'textarea') {
          return `<div class="zhao_formItem" style="grid-column:1/-1"><label>${zhao_f.label}</label>
            <textarea id="zhaoF_${zhao_f.key}" ${zhao_ph}>${zhao_val}</textarea>${zhao_req}</div>`;
        }
        if (zhao_f.type === 'select') {
          return `<div class="zhao_formItem"><label>${zhao_f.label}</label>
            <select id="zhaoF_${zhao_f.key}">${zhao_f.opts.map(o => `<option value="${o[0]}" ${String(zhao_val) === String(o[0]) ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>${zhao_req}</div>`;
        }
        return `<div class="zhao_formItem"><label>${zhao_f.label}</label>
          <input type="${zhao_f.type}" id="zhaoF_${zhao_f.key}" value="${String(zhao_val).replace(/"/g, '&quot;')}" ${zhao_ph}>${zhao_req}</div>`;
      }).join('') + '</div>';
    zhao_mask.classList.add('zhao_show');
  }

  function zhao_closeModal() { zhao_mask.classList.remove('zhao_show'); zhao_editing = null; }
  document.getElementById('zhaoModalClose').addEventListener('click', zhao_closeModal);
  document.getElementById('zhaoModalCancel').addEventListener('click', zhao_closeModal);
  document.getElementById('zhaoAdminAddBtn').addEventListener('click', () => zhao_openModal(null));

  document.getElementById('zhaoModalSave').addEventListener('click', async () => {
    const zhao_cfg = zhao_entityCfg[zhao_entity];
    // 必填校验（JS 效果：表单校验）
    for (const zhao_f of zhao_cfg.form) {
      if (!zhao_f.required) continue;
      const zhao_el = document.getElementById('zhaoF_' + zhao_f.key);
      const zhao_errEl = document.getElementById('zhaoErr_' + zhao_f.key);
      if (!String(zhao_el.value).trim()) {
        if (zhao_errEl) zhao_errEl.textContent = '该项为必填';
        zhao_el.focus();
        return;
      } else if (zhao_errEl) zhao_errEl.textContent = '';
    }
    const zhao_data = {};
    zhao_cfg.form.forEach(zhao_f => {
      const zhao_el = document.getElementById('zhaoF_' + zhao_f.key);
      if (zhao_f.type === 'number') zhao_data[zhao_f.key] = Number(zhao_el.value);
      else if (zhao_f.type === 'select') zhao_data[zhao_f.key] = isNaN(Number(zhao_el.value)) ? zhao_el.value : Number(zhao_el.value);
      else zhao_data[zhao_f.key] = zhao_el.value;
      // 编辑用户时密码留空则不提交该字段
      if (zhao_entity === 'user' && zhao_f.key === 'zhao_password' && !zhao_el.value && zhao_editing) delete zhao_data.zhao_password;
    });
    try {
      const zhao_ret = zhao_editing
        ? await zhao_api(`/admin/${zhao_entity}/${zhao_editing.id}`, { method: 'PUT', body: JSON.stringify(zhao_data) })
        : await zhao_api(`/admin/${zhao_entity}`, { method: 'POST', body: JSON.stringify(zhao_data) });
      console.log('保存结果：', zhao_ret);
      if (zhao_ret.code === 0) {
        zhao_toast(zhao_editing ? '修改成功' : '新增成功');
        zhao_closeModal();
        zhao_loadTable();
      } else {
        zhao_toast(zhao_ret.msg);
      }
    } catch (zhao_e) {
      console.error('保存失败：', zhao_e);
      zhao_toast('保存失败，请查看控制台');
    }
  });

  /* ---------- 初始加载 ---------- */
  zhao_loadStat();
})();
