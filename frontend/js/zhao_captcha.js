/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * zhao_captcha.js —— Canvas 图形验证码（高阶功能：图形验证码）
 * 随机 4 位字符 + 干扰线 + 干扰点，点击刷新，不区分大小写
 */
const zhao_captchaCode = { code: '' };

function zhao_drawCaptcha() {
  const zhao_canvas = document.getElementById('zhaoCaptcha');
  if (!zhao_canvas) return '';
  const zhao_ctx = zhao_canvas.getContext('2d');
  const zhao_chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let zhao_code = '';
  for (let i = 0; i < 4; i++) {
    zhao_code += zhao_chars[Math.floor(Math.random() * zhao_chars.length)];
  }
  zhao_captchaCode.code = zhao_code;
  // 背景
  zhao_ctx.fillStyle = '#faf4e6';
  zhao_ctx.fillRect(0, 0, 132, 44);
  // 干扰线
  for (let i = 0; i < 5; i++) {
    zhao_ctx.beginPath();
    zhao_ctx.moveTo(Math.random() * 132, Math.random() * 44);
    zhao_ctx.lineTo(Math.random() * 132, Math.random() * 44);
    zhao_ctx.strokeStyle = `rgba(157, 50, 50, ${0.2 + Math.random() * 0.3})`;
    zhao_ctx.lineWidth = 1;
    zhao_ctx.stroke();
  }
  // 字符
  const zhao_colors = ['#9d3232', '#2f5d8f', '#2f7d4f', '#9a7b16'];
  for (let i = 0; i < 4; i++) {
    zhao_ctx.save();
    zhao_ctx.font = `bold ${22 + Math.random() * 6}px Microsoft YaHei`;
    zhao_ctx.fillStyle = zhao_colors[i % 4];
    zhao_ctx.translate(20 + i * 28, 26 + (Math.random() * 8 - 4));
    zhao_ctx.rotate((Math.random() - 0.5) * 0.5);
    zhao_ctx.fillText(zhao_code[i], 0, 0);
    zhao_ctx.restore();
  }
  // 干扰点
  for (let i = 0; i < 28; i++) {
    zhao_ctx.beginPath();
    zhao_ctx.arc(Math.random() * 132, Math.random() * 44, 1, 0, Math.PI * 2);
    zhao_ctx.fillStyle = 'rgba(38, 34, 30, .3)';
    zhao_ctx.fill();
  }
  console.log('验证码已刷新（前端本地生成）');
  return zhao_code;
}

// 校验辅助：供登录 / 注册页调用
function zhao_checkCaptcha(zhao_input) {
  return zhao_input.trim().toUpperCase() === zhao_captchaCode.code.toUpperCase();
}
