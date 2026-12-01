@echo off
setlocal EnableExtensions

set "REPOSITORIO=https://github.com/BrenoOF/MedScan.git"
set "BRANCH=frontend"
set "DESTINO=%~dp0."
set "TEMP_REPO=%TEMP%\medscan_main_frontend_%RANDOM%_%RANDOM%"

for /f %%I in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd_HHmmss"') do set "DATA_HORA=%%I"
set "BACKUP=%~dp0..\backups\frontend_%DATA_HORA%"

title MedScan - Atualizar frontend pela branch frontend

echo.
echo ==========================================
echo   Atualizar pela branch frontend
echo ==========================================
echo.
echo O frontend local sera sincronizado com a branch frontend.
echo Antes da atualizacao sera criado um backup em:
echo %BACKUP%
echo.
echo Serao preservados:
echo - .env
echo - node_modules
echo - dist
echo - scripts .bat locais
echo.

choice /C SN /N /M "Continuar? [S/N]: "
if errorlevel 2 (
    echo Operacao cancelada.
    exit /b 0
)

where git >nul 2>&1
if errorlevel 1 (
    echo ERRO: Git nao foi encontrado.
    goto :erro
)

echo.
echo [1/5] Baixando a branch %BRANCH%...
git clone --quiet --depth 1 --single-branch --branch "%BRANCH%" "%REPOSITORIO%" "%TEMP_REPO%"
if errorlevel 1 (
    echo ERRO: Nao foi possivel baixar a branch %BRANCH%.
    goto :erro
)

set "ORIGEM=%TEMP_REPO%\frontend"
if exist "%TEMP_REPO%\package.json" set "ORIGEM=%TEMP_REPO%"

if not exist "%ORIGEM%\package.json" (
    echo ERRO: O projeto frontend nao foi encontrado na branch %BRANCH%.
    goto :erro
)

echo [2/5] Criando backup do frontend local...
if not exist "%BACKUP%" mkdir "%BACKUP%"
robocopy "%DESTINO%" "%BACKUP%" /E /R:2 /W:1 ^
  /XD node_modules dist .git ^
  /XF .env *.log >nul
set "ROBOCOPY_RESULT=%ERRORLEVEL%"
if %ROBOCOPY_RESULT% GEQ 8 (
    echo ERRO: Nao foi possivel criar o backup.
    goto :erro
)

echo [3/5] Sincronizando a branch frontend...
robocopy "%ORIGEM%" "%DESTINO%" /MIR /R:2 /W:1 ^
  /XD node_modules dist .git ^
  /XF .env *.log *.bat >nul
set "ROBOCOPY_RESULT=%ERRORLEVEL%"
if %ROBOCOPY_RESULT% GEQ 8 (
    echo ERRO: Nao foi possivel atualizar o frontend.
    goto :erro
)

echo [4/5] Conferindo os arquivos...
if not exist "%DESTINO%\package.json" (
    echo ERRO: package.json nao encontrado apos a atualizacao.
    goto :erro
)

echo [5/5] Limpando arquivos temporarios...
if exist "%TEMP_REPO%" rmdir /s /q "%TEMP_REPO%"

echo.
echo ==========================================
echo   Frontend atualizado com sucesso!
echo ==========================================
echo.
echo Backup criado em:
echo %BACKUP%
echo.
pause
exit /b 0

:erro
if exist "%TEMP_REPO%" rmdir /s /q "%TEMP_REPO%"
echo.
echo A operacao nao foi concluida.
echo O frontend local nao foi removido.
echo.
pause
exit /b 1
