/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-11-30 | 大模型：Tencent Hunyuan Hy
 */
document.addEventListener('DOMContentLoaded', function zhao_initDatabasePage() {
  const zhao_form = document.getElementById('zhao_databaseForm');
  const zhao_result = document.getElementById('zhao_result');
  const zhao_username = document.getElementById('zhao_username');
  const zhao_password = document.getElementById('zhao_password');

  function zhao_showResult(zhao_msg, zhao_isSuccess) {
    zhao_result.textContent = zhao_msg;
    zhao_result.className = 'zhao_result ' + (zhao_isSuccess ? 'zhao_resultSuccess' : 'zhao_resultError');
  }

  zhao_form.addEventListener('submit', async function zhao_handleSubmit(zhao_event) {
    zhao_event.preventDefault();
    zhao_showResult('正在连接...', true);

    try {
      const zhao_response = await fetch('/api/database/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: zhao_username.value.trim(),
          password: zhao_password.value
        })
      });
      const zhao_data = await zhao_response.json();
      console.log('服务器返回数据：', zhao_data);

      if (zhao_data.code === 0) {
        zhao_showResult(zhao_data.msg, true);
      } else {
        console.error('数据库连接错误：', zhao_data.msg);
        zhao_showResult(zhao_data.msg, false);
      }
    } catch (zhao_error) {
      console.error('请求失败：', zhao_error);
      zhao_showResult('请求失败，请检查后端服务是否已启动。', false);
    }
  });
});
