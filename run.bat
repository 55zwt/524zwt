:: 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
@echo off
chcp 65001 >nul
title 故宫文旅宣传网站 - 赵婉彤 24001010524

cd /d "%~dp0backend"

if not exist "node_modules" (
    echo 正在安装后端依赖...
    call cnpm i
    if errorlevel 1 (
        echo cnpm 安装失败，改用 npm 安装...
        call npm i
    )
)

echo 正在启动后端服务（端口 524）...
start "zwt-backend" cmd /k node app.js

timeout /t 3 >nul
start "" http://localhost:524
