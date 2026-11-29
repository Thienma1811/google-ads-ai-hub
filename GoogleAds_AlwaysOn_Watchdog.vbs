Set WshShell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
WshShell.CurrentDirectory = "C:\Users\Tung\.ads_hub"

pyPath = "C:\Users\Tung\AppData\Roaming\uv\python\cpython-3.11-windows-x86_64-none\pythonw.exe"
If Not fso.FileExists(pyPath) Then
  pyPath = "C:\Users\Tung\AppData\Local\hermes\hermes-agent\venv\Scripts\pythonw.exe"
End If
If Not fso.FileExists(pyPath) Then
  pyPath = "pythonw.exe"
End If

serverScript = "C:\Users\Tung\.ads_hub\ads_hub_server.py"

Do
  cmdCheck = "cmd.exe /c netstat -ano | findstr :8686 | findstr LISTENING >nul 2>&1"
  rc = WshShell.Run(cmdCheck, 0, True)
  If rc <> 0 Then
    WshShell.Run """" & pyPath & """ """ & serverScript & """", 0, False
    WScript.Sleep 3000
  End If
  WScript.Sleep 5000
Loop
