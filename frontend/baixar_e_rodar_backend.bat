@echo off
setlocal EnableExtensions

set "REPOSITORIO=https://github.com/BrenoOF/MedScan.git"
set "BRANCH=backend"
set "BACKEND_DIR=%~dp0..\backend-git"

title MedScan - Baixar e rodar backend

echo.
echo ==========================================
echo   MedScan - Backend da branch backend
echo ==========================================
echo.
echo As credenciais serao usadas somente nesta execucao.
echo Elas nao serao gravadas nem enviadas ao Git.
echo.

where git >nul 2>&1
if errorlevel 1 (
    echo ERRO: Git nao foi encontrado.
    pause
    exit /b 1
)

where java >nul 2>&1
if errorlevel 1 (
    echo ERRO: Java nao foi encontrado no PATH.
    pause
    exit /b 1
)

if not exist "%BACKEND_DIR%\pom.xml" (
    echo Baixando a branch %BRANCH%...
    git clone --single-branch --branch "%BRANCH%" "%REPOSITORIO%" "%BACKEND_DIR%"
    if errorlevel 1 (
        echo ERRO: Falha ao baixar o backend.
        pause
        exit /b 1
    )
) else (
    echo Backend ja baixado em:
    echo %BACKEND_DIR%
)

echo.
set /p "DB_URL=URL JDBC do MariaDB [jdbc:mariadb://127.0.0.1:3307/medscan_test]: "
if not defined DB_URL set "DB_URL=jdbc:mariadb://127.0.0.1:3307/medscan_test"

set /p "DB_USER=Usuario do banco [medscan_test]: "
if not defined DB_USER set "DB_USER=medscan_test"

set /p "DB_PASSWORD=Senha do banco: "
if not defined DB_PASSWORD (
    echo ERRO: A senha do banco e obrigatoria.
    pause
    exit /b 1
)

set "SPRING_DATASOURCE_URL=%DB_URL%"
set "SPRING_DATASOURCE_USERNAME=%DB_USER%"
set "SPRING_DATASOURCE_PASSWORD=%DB_PASSWORD%"
set "SPRING_PROFILES_ACTIVE=local"
set "SERVER_PORT=8080"

cd /d "%BACKEND_DIR%"

if exist "mvnw.cmd" (
    echo.
    echo Iniciando backend na porta 8080...
    call mvnw.cmd spring-boot:run
) else (
    echo ERRO: mvnw.cmd nao encontrado no backend.
    pause
    exit /b 1
)

endlocal
