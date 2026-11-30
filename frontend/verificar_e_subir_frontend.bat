@echo off
setlocal EnableExtensions

set "REPOSITORIO=https://github.com/BrenoOF/MedScan.git"
set "BRANCH=frontend"
set "ORIGEM=%~dp0."
set "TEMP_REPO=%TEMP%\medscan_frontend_%RANDOM%_%RANDOM%"
set "ENVIO_REALIZADO=0"

title MedScan - Verificar e subir frontend

echo.
echo ==========================================
echo   Verificar e subir frontend do MedScan
echo ==========================================
echo Repositorio: %REPOSITORIO%
echo Branch: %BRANCH%
echo.

where git >nul 2>&1
if errorlevel 1 (
    echo ERRO: Git nao foi encontrado no computador.
    goto :erro
)

echo [1/5] Consultando a branch remota...
git clone --quiet --depth 1 --single-branch --branch "%BRANCH%" "%REPOSITORIO%" "%TEMP_REPO%"
if errorlevel 1 (
    echo ERRO: Nao foi possivel acessar o repositorio.
    echo Confira a internet e a autenticacao do GitHub.
    goto :erro
)

echo [2/5] Comparando somente a pasta frontend...
robocopy "%ORIGEM%" "%TEMP_REPO%\frontend" /MIR /R:2 /W:1 /XD node_modules dist .git /XF .env *.log >nul
set "RESULTADO_COPIA=%ERRORLEVEL%"
if %RESULTADO_COPIA% GEQ 8 (
    echo ERRO: Nao foi possivel comparar/copiar o frontend.
    goto :erro
)

cd /d "%TEMP_REPO%"
git add --all -- frontend

echo [3/5] Verificando se existem alteracoes...
git diff --cached --quiet
if not errorlevel 1 goto :sem_alteracoes

echo [4/5] Criando o commit...
git commit -m "Atualiza frontend"
if errorlevel 1 (
    echo ERRO: Nao foi possivel criar o commit.
    echo Configure git user.name e git user.email, se necessario.
    goto :erro
)

echo [5/5] Enviando para a branch %BRANCH%...
git push origin "%BRANCH%"
if errorlevel 1 (
    echo ERRO: O GitHub recusou o envio.
    echo Confira sua permissao e autenticacao no repositorio.
    goto :erro
)

set "ENVIO_REALIZADO=1"
goto :sucesso

:sem_alteracoes
echo.
echo Nenhuma alteracao encontrada. Nenhum commit ou push foi feito.
goto :sucesso

:sucesso
cd /d "%ORIGEM%"
if exist "%TEMP_REPO%" rmdir /s /q "%TEMP_REPO%"
echo.
if "%ENVIO_REALIZADO%"=="1" (
    echo Frontend atualizado com sucesso na branch %BRANCH%.
) else (
    echo A pasta frontend ja esta atualizada.
)
echo O backend nao foi alterado.
echo.
pause
exit /b 0

:erro
cd /d "%ORIGEM%"
if exist "%TEMP_REPO%" rmdir /s /q "%TEMP_REPO%"
echo.
echo O processo nao foi concluido. O backend nao foi alterado.
echo.
pause
exit /b 1
