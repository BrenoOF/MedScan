@echo off
setlocal EnableExtensions

title MedScan - Enviar frontend para main

echo.
echo ==========================================
echo   Enviar somente o frontend para main
echo ==========================================
echo.
echo O conteudo atual de main sera preservado.
echo Somente a pasta main/frontend sera atualizada.
echo.

choice /C SN /N /M "Continuar? [S/N]: "
if errorlevel 2 (
    echo Operacao cancelada.
    exit /b 0
)

call "%~dp0enviar_frontend_para_main.bat"
exit /b %ERRORLEVEL%
