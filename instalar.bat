@echo off
title Instalador - Péndulo de Schopenhauer
echo Iniciando instalación del Péndulo de Schopenhauer...
echo.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0instalar.ps1"
echo.
echo Presiona cualquier tecla para salir...
pause > nul
