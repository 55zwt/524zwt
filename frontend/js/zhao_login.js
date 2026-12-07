/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * zhao_login.js —— 登录页脚本
 * JS 效果：表单校验（正则校验用户名 / 密码长度 / 验证码）
 * 登录成功后 token 存入 localStorage，实现登录状态保持
 */
(function () {
  // 已登录则直接跳转个人中心
  if (zhao_getToken() && zhao_getUser()) {
    console.log('检测到已有登录态，跳转个人中心');
    location.href = 'profile.html';
    return;
  }

  zhao_drawCaptcha();
  document.getElementById('zhaoCaptcha').addEventListener('click', zhao_drawCaptcha);

  // 登录后回跳来源页
  const zhao_from = new URLSearchParams(location.search).get('from') || 'index.html';

  /* ---------- 表单校验（JS 效果：表单校验） ---------- */
  function zhao_validate() {
    const zhao_name = document.getElementById('zhaoLoginName');
    const zhao_pwd = document.getElementById('zhaoLoginPwd');
    const zhao_cap = document.getElementById('zhaoLoginCaptcha');
    let zhao_ok = true;
    // 用户名正则：4-16 位字母数字下划线
    const zhao_nameRe = /^\w{4,16}$/;
    if (!zhao_nameRe.test(zhao_name.value.trim())) {
      document.getElementById('zhaoNameErr').textContent = '用户名需为 4-16 位字母 / 数字 / 下划线';
      zhao_name.classList.add('zhao_inputErr');
      zhao_ok = false;
    } else {
      document.getElementById('zhaoNameErr').textContent = '';
      zhao_name.classList.remove('zhao_inputErr');
    }
    if (zhao_pwd.value.length < 6) {
      document.getElementById('zhaoPwdErr').textContent = '密码长度不能少于 6 位';
      zhao_pwd.classList.add('zhao_inputErr');
      zhao_ok = false;
    } else {
      document.getElementById('zhaoPwdErr').textContent = '';
      zhao_pwd.classList.remove('zhao_inputErr');
    }
    if (!zhao_checkCaptcha(zhao_cap.value)) {
      document.getElementById('zhaoCaptchaErr').textContent = '验证码不正确';
      zhao_ok = false;
      zhao_drawCaptcha();
      zhao_cap.value = '';
    } else {
      document.getElementById('zhaoCaptchaErr').textContent = '';
    }
    console.log('登录表单校验结果：', zhao_ok ? '通过' : '未通过');
    return zhao_ok;
  }

  document.getElementById('zhaoLoginForm').addEventListener('submit', async (zhao_e) => {
    zhao_e.preventDefault();
    if (!zhao_validate()) return;
    try {
      const zhao_ret = await zhao_api('/user/login', {
        method: 'POST',
        body: JSON.stringify({
          username: document.getElementById('zhaoLoginName').value.trim(),
          password: document.getElementById('zhaoLoginPwd').value
        })
      });
      if (zhao_ret.code !== 0) {
        console.error('登录失败：', zhao_ret.msg);
        zhao_toast(zhao_ret.msg);
        zhao_drawCaptcha();
        return;
      }
      // 登录状态保持：token + 用户信息存入 localStorage
      const zhao_remember = document.getElementById('zhaoRemember').checked;
      if (zhao_remember) {
        zhao_saveLogin(zhao_ret.data.token, zhao_ret.data.user);
        console.log('token 已保存到 localStorage（记住我）');
      } else {
        sessionStorage.setItem('zhao_token', zhao_ret.data.token);
        sessionStorage.setItem('zhao_user', JSON.stringify(zhao_ret.data.user));
        console.log('token 已保存到 sessionStorage');
        zhao_saveLogin(zhao_ret.data.token, zhao_ret.data.user); // 统一读写 localStorage，保证各页面共享
      }
      zhao_toast('登录成功，欢迎回来～');
      setTimeout(() => { location.href = zhao_from; }, 800);
    } catch (zhao_e) {
      console.error('登录请求异常：', zhao_e);
      zhao_toast('登录失败，请稍后再试');
    }
  });
})();
