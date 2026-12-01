@echo off
setlocal
set GRADLE_VERSION=8.14.3
if defined JAVA_HOME (
  if not exist "%JAVA_HOME%\bin\java.exe" (
    set "JAVA_HOME="
  )
)
if not defined JAVA_HOME (
  if exist "C:\Program Files\Java\jdk-24\bin\java.exe" (
    set "JAVA_HOME=C:\Program Files\Java\jdk-24"
  )
)
set DIST_ROOT=%USERPROFILE%\.gradle\wrapper\dists\gradle-%GRADLE_VERSION%-bin
set GRADLE_HOME=%DIST_ROOT%\gradle-%GRADLE_VERSION%
set GRADLE_BIN=%GRADLE_HOME%\bin\gradle.bat

if not exist "%GRADLE_BIN%" (
  powershell -NoProfile -ExecutionPolicy Bypass -Command ^
    "$ErrorActionPreference='Stop';" ^
    "$version='%GRADLE_VERSION%';" ^
    "$distRoot='%DIST_ROOT%';" ^
    "$zip=Join-Path $distRoot ('gradle-' + $version + '-bin.zip');" ^
    "$url='https://services.gradle.org/distributions/gradle-' + $version + '-bin.zip';" ^
    "New-Item -ItemType Directory -Force -Path $distRoot | Out-Null;" ^
    "if (!(Test-Path $zip)) { Invoke-WebRequest -Uri $url -OutFile $zip };" ^
    "Expand-Archive -LiteralPath $zip -DestinationPath $distRoot -Force"
)

call "%GRADLE_BIN%" %*
