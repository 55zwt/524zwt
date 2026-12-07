/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * zhao_canvas.js —— 首页 Canvas 粒子背景动画
 * 动画：canvas 粒子（requestAnimationFrame 驱动，金色尘埃漂浮 + 鼠标交互连线）
 */
(function () {
  const zhao_canvas = document.getElementById('zhaoCanvas');
  if (!zhao_canvas) return;
  const zhao_ctx = zhao_canvas.getContext('2d');
  let zhao_W = 0, zhao_H = 0, zhao_dots = [];
  const zhao_mouse = { x: -9999, y: -9999 };
  const zhao_COUNT = 70;

  function zhao_resize() {
    zhao_W = zhao_canvas.width = window.innerWidth;
    zhao_H = zhao_canvas.height = window.innerHeight;
  }
  function zhao_init() {
    zhao_dots = [];
    for (let i = 0; i < zhao_COUNT; i++) {
      zhao_dots.push({
        x: Math.random() * zhao_W,
        y: Math.random() * zhao_H,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        r: Math.random() * 2.2 + 0.8,
        a: Math.random() * 0.5 + 0.2
      });
    }
  }
  function zhao_step() {
    zhao_ctx.clearRect(0, 0, zhao_W, zhao_H);
    for (const d of zhao_dots) {
      d.x += d.vx; d.y += d.vy;
      if (d.x < 0 || d.x > zhao_W) d.vx *= -1;
      if (d.y < 0 || d.y > zhao_H) d.vy *= -1;
      zhao_ctx.beginPath();
      zhao_ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      zhao_ctx.fillStyle = `rgba(201, 162, 39, ${d.a})`;
      zhao_ctx.fill();
    }
    // 粒子之间距离小于 110px 时连线，靠近鼠标时高亮
    for (let i = 0; i < zhao_dots.length; i++) {
      for (let j = i + 1; j < zhao_dots.length; j++) {
        const dx = zhao_dots[i].x - zhao_dots[j].x;
        const dy = zhao_dots[i].y - zhao_dots[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 110) {
          zhao_ctx.beginPath();
          zhao_ctx.moveTo(zhao_dots[i].x, zhao_dots[i].y);
          zhao_ctx.lineTo(zhao_dots[j].x, zhao_dots[j].y);
          zhao_ctx.strokeStyle = `rgba(157, 50, 50, ${0.16 * (1 - dist / 110)})`;
          zhao_ctx.lineWidth = 1;
          zhao_ctx.stroke();
        }
      }
      const mdx = zhao_dots[i].x - zhao_mouse.x;
      const mdy = zhao_dots[i].y - zhao_mouse.y;
      const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
      if (mdist < 150) {
        zhao_ctx.beginPath();
        zhao_ctx.moveTo(zhao_dots[i].x, zhao_dots[i].y);
        zhao_ctx.lineTo(zhao_mouse.x, zhao_mouse.y);
        zhao_ctx.strokeStyle = `rgba(242, 201, 121, ${0.4 * (1 - mdist / 150)})`;
        zhao_ctx.stroke();
      }
    }
    requestAnimationFrame(zhao_step);
  }
  window.addEventListener('resize', () => { zhao_resize(); zhao_init(); });
  window.addEventListener('mousemove', (e) => { zhao_mouse.x = e.clientX; zhao_mouse.y = e.clientY; });
  window.addEventListener('mouseout', () => { zhao_mouse.x = -9999; zhao_mouse.y = -9999; });
  zhao_resize();
  zhao_init();
  zhao_step();
  console.log('Canvas 粒子背景动画已启动');
})();
