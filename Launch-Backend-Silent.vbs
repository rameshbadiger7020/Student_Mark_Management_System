Set WshShell = CreateObject("WScript.Shell")
WshShell.CurrentDirectory = "C:\Users\ramesh\OneDrive\Documents\sp mini project\student-mark-management\backend"
WshShell.Run """C:\Program Files\Java\jdk-27.0.1.0.3\bin\javaw.exe"" -jar target\studentmarks-1.0.0.jar", 0, False
