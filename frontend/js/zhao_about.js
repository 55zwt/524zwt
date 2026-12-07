/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * zhao_about.js —— 关于页脚本：常见问题手风琴（点击展开 / 收起，同时只开一项）
 */
(function () {
  const zhao_items = document.querySelectorAll('#zhaoAccordion .zhao_accordionItem');
  zhao_items.forEach(zhao_item => {
    zhao_item.querySelector('.zhao_accordionHead').addEventListener('click', () => {
      const zhao_wasOpen = zhao_item.classList.contains('zhao_on');
      zhao_items.forEach(x => x.classList.remove('zhao_on'));
      if (!zhao_wasOpen) zhao_item.classList.add('zhao_on');
      console.log('手风琴切换：', zhao_item.querySelector('.zhao_accordionHead').textContent.trim());
    });
  });
})();
