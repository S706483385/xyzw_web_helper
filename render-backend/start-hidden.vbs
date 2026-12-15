' 以无窗口方式启动 render-backend 服务，供 Windows 计划任务（开机/登录自启）调用。
' 也可以用：wscript.exe "render-backend\start-hidden.vbs"
Option Explicit
Dim fso, sh, here
Set fso = CreateObject("Scripting.FileSystemObject")
Set sh = CreateObject("WScript.Shell")
here = fso.GetParentFolderName(WScript.ScriptFullName)
sh.CurrentDirectory = here
' 第二个参数 0 = 隐藏窗口；第三个参数 False = 不等待
sh.Run "node server.js", 0, False
