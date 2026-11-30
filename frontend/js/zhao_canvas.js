/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-11-30 | 大模型：Tencent Hunyuan Hy
 */
(function zhao_initCanvasAnimation() {
  const zhao_canvas = document.getElementById('zhaoCanvas');
  if (!zhao_canvas) return;

  const zhao_ctx = zhao_canvas.getContext('2d');
  let zhao_width = 0;
  let zhao_height = 0;
  let zhao_particles = [];
  const zhao_particleCount = 90;

  function zhao_resize() {
    zhao_width = zhao_canvas.width = window.innerWidth;
    zhao_height = zhao_canvas.height = window.innerHeight;
  }

  function zhao_createParticle() {
    return {
      x: Math.random() * zhao_width,
      y: Math.random() * zhao_height,
      r: Math.random() * 2 + 1,
      dx: (Math.random() - 0.5) * 0.5,
      dy: (Math.random() - 0.5) * 0.5,
      alpha: Math.random() * 0.5 + 0.2
    };
  }

  function zhao_initParticles() {
    zhao_particles = [];
    for (let zhao_i = 0; zhao_i < zhao_particleCount; zhao_i++) {
      zhao_particles.push(zhao_createParticle());
    }
  }

  function zhao_draw() {
    zhao_ctx.clearRect(0, 0, zhao_width, zhao_height);

    for (let zhao_i = 0; zhao_i < zhao_particles.length; zhao_i++) {
      const zhao_p = zhao_particles[zhao_i];
      zhao_p.x += zhao_p.dx;
      zhao_p.y += zhao_p.dy;

      if (zhao_p.x < 0 || zhao_p.x > zhao_width) zhao_p.dx *= -1;
      if (zhao_p.y < 0 || zhao_p.y > zhao_height) zhao_p.dy *= -1;

      zhao_ctx.beginPath();
      zhao_ctx.arc(zhao_p.x, zhao_p.y, zhao_p.r, 0, Math.PI * 2);
      zhao_ctx.fillStyle = 'rgba(165, 180, 252, ' + zhao_p.alpha + ')';
      zhao_ctx.fill();
    }

    for (let zhao_i = 0; zhao_i < zhao_particles.length; zhao_i++) {
      for (let zhao_j = zhao_i + 1; zhao_j < zhao_particles.length; zhao_j++) {
        const zhao_a = zhao_particles[zhao_i];
        const zhao_b = zhao_particles[zhao_j];
        const zhao_dx = zhao_a.x - zhao_b.x;
        const zhao_dy = zhao_a.y - zhao_b.y;
        const zhao_dist = Math.sqrt(zhao_dx * zhao_dx + zhao_dy * zhao_dy);

        if (zhao_dist < 110) {
          zhao_ctx.beginPath();
          zhao_ctx.moveTo(zhao_a.x, zhao_a.y);
          zhao_ctx.lineTo(zhao_b.x, zhao_b.y);
          zhao_ctx.strokeStyle = 'rgba(129, 140, 248, ' + (0.18 * (1 - zhao_dist / 110)) + ')';
          zhao_ctx.stroke();
        }
      }
    }

    window.requestAnimationFrame(zhao_draw);
  }

  zhao_resize();
  zhao_initParticles();
  window.addEventListener('resize', function zhao_onResize() {
    zhao_resize();
    zhao_initParticles();
  });
  zhao_draw();
})();
