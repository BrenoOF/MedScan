@echo off
setlocal EnableExtensions

set "REPOSITORIO=https://github.com/BrenoOF/MedScan.git"
set "BRANCH=frontend"
rem O ponto evita que a barra final do caminho escape as aspas no Robocopy.
set "ORIGEM=%~dp0."
set "TEMP_REPO=%TEMP%\medscan_frontend_upload_%RANDOM%_%RANDOM%"

title MedScan - Publicar frontend

echo.
echo ==========================================
echo   MedScan - Atualizacao do frontend
echo ==========================================
echo.
echo Repositorio: %REPOSITORIO%
echo Branch:       %BRANCH%
echo Origem:       %ORIGEM%
echo.

where git >nul 2>&1
if errorlevel 1 (
    echo ERRO: Git nao foi encontrado.
    echo Instale o Git e tente novamente.
    goto :erro
)

echo [1/5] Baixando a branch %BRANCH%...
git clone --quiet --depth 1 --single-branch --branch "%BRANCH%" "%REPOSITORIO%" "%TEMP_REPO%"
if errorlevel 1 (
    echo ERRO: Nao foi possivel baixar o repositorio.
    echo Verifique sua internet e sua autenticacao no GitHub.
    goto :erro
)

echo [2/5] Sincronizando somente a pasta frontend...
robocopy "%ORIGEM%" "%TEMP_REPO%\frontend" /MIR /R:2 /W:1 /XD node_modules dist .git /XF .env *.log >nul
set "ROBOCOPY_RESULT=%ERRORLEVEL%"
if %ROBOCOPY_RESULT% GEQ 8 (
    echo ERRO: Falha ao copiar os arquivos do frontend.
    goto :erro
)

cd /d "%TEMP_REPO%"

echo [3/5] Conferindo alteracoes...
git add --all -- frontend
git diff --cached --quiet
if not errorlevel 1 (
    echo.
    echo Nenhuma alteracao nova foi encontrada.
    goto :sucesso
)

echo [4/5] Criando commit...
git commit -m "Atualiza frontend e corrige cadastro de paciente"
if errorlevel 1 (
    echo ERRO: Nao foi possivel criar o commit.
    echo Confira se git user.name e git user.email estao configurados.
    goto :erro
)

echo [5/5] Enviando para a branch %BRANCH%...
git push origin "%BRANCH%"
if errorlevel 1 (
    echo ERRO: O GitHub recusou o envio.
    echo Confira sua permissao no repositorio e sua autenticacao.
    goto :erro
)

:sucesso
cd /d "%ORIGEM%"
if exist "%TEMP_REPO%" rmdir /s /q "%TEMP_REPO%"
echo.
echo ==========================================
echo   Frontend enviado com sucesso!
echo   Branch: %BRANCH%
echo ==========================================
echo.
pause
exit /b 0

:erro
cd /d "%ORIGEM%"
if exist "%TEMP_REPO%" rmdir /s /q "%TEMP_REPO%"
echo.
echo O envio nao foi concluido. Nenhum arquivo do backend foi alterado.
echo.
pause
exit /b 1
