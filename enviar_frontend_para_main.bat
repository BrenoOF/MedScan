@echo off
setlocal EnableExtensions

set "REPOSITORIO=https://github.com/BrenoOF/MedScan.git"
set "ORIGEM=%~dp0."
set "TEMP_REPO=%TEMP%\medscan_main_upload_%RANDOM%_%RANDOM%"

title MedScan - Enviar frontend para main

echo.
echo ==========================================
echo   Enviar frontend local para a branch main
echo ==========================================
echo.
echo Repositorio: %REPOSITORIO%
echo Destino: main
echo.
echo ATENCAO: a branch main remota sera substituida pelo frontend.
echo O backend local nao sera enviado.
echo.
choice /C SN /N /M "Continuar? [S/N]: "
if errorlevel 2 exit /b 0

where git >nul 2>&1
if errorlevel 1 (
    echo ERRO: Git nao foi encontrado.
    goto :erro
)

echo [1/5] Clonando a branch main...
git clone --quiet --depth 1 --single-branch --branch main "%REPOSITORIO%" "%TEMP_REPO%"
if errorlevel 1 (
    echo ERRO: Nao foi possivel clonar a branch main.
    goto :erro
)

echo [2/5] Substituindo somente o conteudo do repositorio pelo frontend...
for /d %%D in ("%TEMP_REPO%\*") do (
    if /I not "%%~nxD"==".git" rmdir /s /q "%%D"
)
for %%F in ("%TEMP_REPO%\*") do del /q "%%F"

robocopy "%ORIGEM%" "%TEMP_REPO%" /MIR /R:2 /W:1 /XD node_modules dist .git /XF .env *.log >nul
set "ROBOCOPY_RESULT=%ERRORLEVEL%"
if %ROBOCOPY_RESULT% GEQ 8 (
    echo ERRO: Falha ao copiar o frontend.
    goto :erro
)

cd /d "%TEMP_REPO%"
git add --all

echo [3/5] Criando commit...
git commit -m "Atualiza frontend MedScan" >nul
if errorlevel 1 echo Nenhuma alteracao nova ou commit vazio.

echo [4/5] Enviando diretamente para main...
git push origin HEAD:main --force
if errorlevel 1 (
    echo ERRO: O GitHub recusou o envio.
    echo Verifique sua autenticacao e permissao no repositorio.
    goto :erro
)

echo [5/5] Limpando arquivos temporarios...
cd /d "%ORIGEM%"
if exist "%TEMP_REPO%" rmdir /s /q "%TEMP_REPO%"

echo.
echo ==========================================
echo   Frontend enviado para main com sucesso!
echo ==========================================
echo.
pause
exit /b 0

:erro
cd /d "%ORIGEM%"
if exist "%TEMP_REPO%" rmdir /s /q "%TEMP_REPO%"
echo.
echo O envio nao foi concluido.
echo.
pause
exit /b 1
