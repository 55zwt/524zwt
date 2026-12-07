/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * zhao_register.js —— 注册页脚本
 * JS 效果：表单校验（用户名 / 邮箱 / 密码长度 / 两次密码一致 / 验证码，共 5 种规则）
 */
(function () {
  zhao_drawCaptcha();
  document.getElementById('zhaoCaptcha').addEventListener('click', zhao_drawCaptcha);

  function zhao_setErr(zhao_id, zhao_msg, zhao_input) {
    document.getElementById(zhao_id).textContent = zhao_msg;
    if (zhao_input) zhao_input.classList.toggle('zhao_inputErr', !!zhao_msg);
  }

  function zhao_validate() {
    const zhao_name = document.getElementById('zhaoRegName');
    const zhao_email = document.getElementById('zhaoRegEmail');
    const zhao_pwd = document.getElementById('zhaoRegPwd');
    const zhao_pwd2 = document.getElementById('zhaoRegPwd2');
    const zhao_cap = document.getElementById('zhaoRegCaptcha');
    let zhao_ok = true;
    // 规则1：用户名 4-16 位字母数字下划线
    if (!/^\w{4,16}$/.test(zhao_name.value.trim())) {
      zhao_setErr('zhaoRegNameErr', '用户名需为 4-16 位字母 / 数字 / 下划线', zhao_name);
      zhao_ok = false;
    } else zhao_setErr('zhaoRegNameErr', '', zhao_name);
    // 规则2：邮箱格式（选填，填写则校验）
    if (zhao_email.value.trim() && !/^[\w.-]+@[\w-]+(\.[\w-]+)+$/.test(zhao_email.value.trim())) {
      zhao_setErr('zhaoRegEmailErr', '邮箱格式不正确', zhao_email);
      zhao_ok = false;
    } else zhao_setErr('zhaoRegEmailErr', '', zhao_email);
    // 规则3：密码至少 6 位
    if (zhao_pwd.value.length < 6) {
      zhao_setErr('zhaoRegPwdErr', '密码长度不能少于 6 位', zhao_pwd);
      zhao_ok = false;
    } else zhao_setErr('zhaoRegPwdErr', '', zhao_pwd);
    // 规则4：两次密码一致
    if (zhao_pwd2.value !== zhao_pwd.value) {
      zhao_setErr('zhaoRegPwd2Err', '两次输入的密码不一致', zhao_pwd2);
      zhao_ok = false;
    } else zhao_setErr('zhaoRegPwd2Err', '', zhao_pwd2);
    // 规则5：图形验证码
    if (!zhao_checkCaptcha(zhao_cap.value)) {
      document.getElementById('zhaoCaptchaErr').textContent = '验证码不正确';
      zhao_ok = false;
      zhao_drawCaptcha();
      zhao_cap.value = '';
    } else document.getElementById('zhaoCaptchaErr').textContent = '';
    console.log('注册表单校验结果：', zhao_ok ? '通过' : '未通过');
    return zhao_ok;
  }

  document.getElementById('zhaoRegForm').addEventListener('submit', async (zhao_e) => {
    zhao_e.preventDefault();
    if (!zhao_validate()) return;
    try {
      const zhao_ret = await zhao_api('/user/register', {
        method: 'POST',
        body: JSON.stringify({
          username: document.getElementById('zhaoRegName').value.trim(),
          nickname: document.getElementById('zhaoRegNick').value.trim(),
          email: document.getElementById('zhaoRegEmail').value.trim(),
          password: document.getElementById('zhaoRegPwd').value
        })
      });
      if (zhao_ret.code !== 0) {
        console.error('注册失败：', zhao_ret.msg);
        zhao_toast(zhao_ret.msg);
        zhao_drawCaptcha();
        return;
      }
      console.log('注册成功：', zhao_ret.data);
      const zhao_okBox = document.getElementById('zhaoRegOk');
      zhao_okBox.textContent = '注册成功！2 秒后跳转登录页……';
      zhao_okBox.style.display = 'block';
      zhao_toast('注册成功');
      setTimeout(() => { location.href = 'login.html'; }, 2000);
    } catch (zhao_e) {
      console.error('注册请求异常：', zhao_e);
      zhao_toast('注册失败，请稍后再试');
    }
  });
})();
