Set WshShell = CreateObject("WScript.Shell")
WshShell.CurrentDirectory = "C:\Users\Tung\.ads_hub"
WshShell.Run "cmd /c netstat -ano | findstr :8686 >nul || start /b pythonw ""C:\Users\Tung\.ads_hub\ads_hub_server.py""", 0, True
WScript.Sleep 1000
WshShell.Run "http://localhost:8686", 1, False
