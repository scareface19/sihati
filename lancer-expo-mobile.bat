@echo off
chcp 65001 > nul
title SIHATI - Serveur Expo Mobile
color 0B
cls
echo ======================================================================
echo          📱 SIHATI MOBILE - COMPAGNON MÉDICAL PATIENT
echo ======================================================================
echo.
echo  Serveur Expo SDK 51 actif sur :
echo  ▶ URL Locale : exp://10.61.73.12:8081
echo  ▶ Interface Web : http://localhost:8081
echo.
echo  INSTRUCTIONS :
echo  1. Ouvrez l'application Expo Go sur votre smartphone Android ou iPhone
echo  2. Scannez le QR Code ci-dessous ou saisissez l'adresse : exp://10.61.73.12:8081
echo.
echo ======================================================================
echo.
cd /d "%~dp0mobile"
npx expo start -c
pause
