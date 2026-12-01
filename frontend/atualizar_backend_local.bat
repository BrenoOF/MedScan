@echo off
setlocal EnableExtensions

set "REPOSITORIO=https://github.com/BrenoOF/MedScan.git"
set "BRANCH=backend"
set "DESTINO=%~dp0..\backend"
set "TEMP_REPO=%TEMP%\medscan_backend_%RANDOM%_%RANDOM%"

title MedScan - Atualizar backend local

echo.
echo ==========================================
echo   Atualizar backend local
echo ==========================================
echo.
echo A branch backend sera baixada novamente.
echo Somente a pasta local MedScan-main\backend sera atualizada.
echo O frontend nao sera alterado.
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
echo [1/4] Baixando a branch %BRANCH%...
git clone --quiet --depth 1 --single-branch --branch "%BRANCH%" "%REPOSITORIO%" "%TEMP_REPO%"
if errorlevel 1 (
    echo ERRO: Nao foi possivel baixar a branch %BRANCH%.
    goto :erro
)

set "ORIGEM=%TEMP_REPO%"
if exist "%TEMP_REPO%\backend\pom.xml" set "ORIGEM=%TEMP_REPO%\backend"

if not exist "%ORIGEM%\pom.xml" (
    echo ERRO: pom.xml nao encontrado na branch %BRANCH%.
    goto :erro
)

echo [2/4] Preparando a pasta local...
if not exist "%DESTINO%" mkdir "%DESTINO%"

echo [3/4] Sincronizando o backend...
robocopy "%ORIGEM%" "%DESTINO%" /MIR /R:2 /W:1 ^
  /XD .git target .idea ^
  /XF .env *.log application-local.properties >nul
set "ROBOCOPY_RESULT=%ERRORLEVEL%"
if %ROBOCOPY_RESULT% GEQ 8 (
    echo ERRO: Falha ao atualizar a pasta backend.
    goto :erro
)

echo [4/4] Limpando arquivos temporarios...
if exist "%TEMP_REPO%" rmdir /s /q "%TEMP_REPO%"

echo.
echo ==========================================
echo   Backend local atualizado com sucesso!
echo ==========================================
echo.
echo Pasta atualizada:
echo %DESTINO%
echo.
pause
exit /b 0

:erro
if exist "%TEMP_REPO%" rmdir /s /q "%TEMP_REPO%"
echo.
echo A operacao nao foi concluida.
echo.
pause
exit /b 1
