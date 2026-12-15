@echo off
setlocal enabledelayedexpansion
rem 本文件是 UTF-8 编码，必须把控制台切到 65001，否则中文会乱码
chcp 65001 >nul 2>nul
cd /d "%~dp0"
title XYZW 预览一键启动

echo ==========================================
echo   XYZW Web Helper 预览版一键启动
echo   后端 3001  +  预览 4173（先 build 再 preview）
echo ==========================================
echo 工作目录: %CD%
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [错误] 找不到 node 命令，请先安装 Node.js 18+ 并加入 PATH
  goto :fail
)
set "NODE_VER=unknown"
for /f "delims=" %%v in ('node -v 2^>nul') do set "NODE_VER=%%v"
echo [1/5] Node 版本: !NODE_VER!

set "PM="
where pnpm >nul 2>nul
if not errorlevel 1 set "PM=pnpm"
if not defined PM (
  where npm >nul 2>nul
  if not errorlevel 1 set "PM=npm"
)
if not defined PM (
  echo [错误] 找不到 pnpm / npm，请安装其中之一
  goto :fail
)
echo       包管理器: !PM!

rem ---------- 2. 依赖 ----------
echo.
echo [2/5] 检查依赖...
if not exist "node_modules" (
  echo       前端依赖缺失，开始安装...
  call !PM! install
  if errorlevel 1 (
    echo [错误] 前端依赖安装失败
    goto :fail
  )
) else (
  echo       前端依赖已就绪
)

if not exist "render-backend\node_modules" (
  echo       后端依赖缺失，开始安装...
  pushd render-backend
  call npm install
  set "BACKEND_INSTALL_ERR=!errorlevel!"
  popd
  if not "!BACKEND_INSTALL_ERR!"=="0" (
    echo [错误] 后端依赖安装失败
    goto :fail
  )
) else (
  echo       后端依赖已就绪
)

rem ---------- 3. 后端配置 ----------
echo.
echo [3/5] 检查后端配置...
if not exist "render-backend\.env" (
  echo       未找到 render-backend\.env，生成默认配置...
  > "render-backend\.env" echo # 本地开发配置（已加入 .gitignore，不会入库）
  >> "render-backend\.env" echo PORT=3001
  >> "render-backend\.env" echo API_KEY=xyzw-local-dev-key
  echo       已生成：PORT=3001 API_KEY=xyzw-local-dev-key
) else (
  echo       render-backend\.env 已存在
)

if not exist "render-backend\whitelist.json" (
  if exist "render-backend\whitelist.example.json" (
    copy /y "render-backend\whitelist.example.json" "render-backend\whitelist.json" >nul
    echo       已由 whitelist.example.json 初始化白名单（默认账号 xyzw / 123456）
  )
)

rem ---------- 4. 端口占用（只提示，不阻断） ----------
echo.
echo [4/5] 检查端口占用...
call :checkport 3001 后端
call :checkport 4173 预览

if /i "%~1"=="--check" (
  echo.
  echo [--check] 自检通过，未启动任何服务。
  exit /b 0
)

rem ---------- 5. 启动后端 + 构建 + 预览 ----------
echo.
echo [5/5] 启动后端 render-backend ^(http://127.0.0.1:3001^) ...
start "XYZW 后端 :3001" /D "%~dp0render-backend" cmd /k node server.js
call :wait 2

echo       构建前端...
call !PM! build
if errorlevel 1 (
  echo [错误] 前端构建失败，请查看上方报错
  echo       后端窗口仍在运行，可关闭该窗口结束后端
  goto :fail
)

echo       启动预览 Vite ^(http://localhost:4173^) ...
start "XYZW 预览 :4173" /D "%~dp0." cmd /k !PM! preview

echo.
echo ==========================================
echo   启动完成
echo   预览: http://localhost:4173
echo   后端: http://127.0.0.1:3001/health
echo   自检: http://127.0.0.1:3001/auth/probe
echo   日志: render-backend\logs\frontend-日期.log
echo ==========================================
echo.
echo 关闭这两个新窗口即可停止服务。
pause
exit /b 0

rem ---------- 子过程 ----------
:checkport
netstat -ano | findstr /C:":%~1 " | findstr /C:"LISTENING" >nul 2>nul
if not errorlevel 1 (
  echo       [警告] 端口 %~1 已被占用^（%~2^），若其已是本服务可忽略
) else (
  echo       端口 %~1 空闲
)
exit /b 0

:wait
ping -n %~1 127.0.0.1 >nul 2>nul
exit /b 0

:fail
echo.
echo 启动失败，请把上面的错误信息截图发给开发。
pause
exit /b 1
