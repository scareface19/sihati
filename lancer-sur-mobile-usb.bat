@echo off
setlocal
set "PATH=C:\Users\PC\AppData\Local\Android\Sdk\platform-tools;%PATH%"

echo ========================================================
echo   Lancement de Sihati Mobile sur le smartphone via USB
echo ========================================================

echo Verification de la connexion ADB...
adb devices -l

echo.
echo Configuration du tunnel USB (Reverse Ports)...
adb reverse tcp:8081 tcp:8081
adb reverse tcp:3005 tcp:3005

echo.
echo Lancement d'Expo Go sur le smartphone...
adb shell am start -a android.intent.action.VIEW -d "exp://127.0.0.1:8081"

echo.
echo Termine. Verifiez l'ecran de votre smartphone.
pause
