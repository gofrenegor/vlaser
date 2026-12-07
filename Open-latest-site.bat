@echo off
setlocal
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -Command "& { $ErrorActionPreference = 'Stop'; try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; $dir = Join-Path $env:TEMP ('main-site-' + [guid]::NewGuid().ToString('N')); New-Item -ItemType Directory -Path $dir | Out-Null; $zip = Join-Path $dir 'site.zip'; Write-Host 'Downloading the latest site...'; Invoke-WebRequest -UseBasicParsing -Uri 'https://github.com/gofrenegor/vlaser/archive/refs/heads/main.zip' -OutFile $zip; Expand-Archive -LiteralPath $zip -DestinationPath $dir; $index = Join-Path $dir 'vlaser-main\index.html'; if (-not (Test-Path -LiteralPath $index -PathType Leaf)) { throw 'index.html was not found in the downloaded archive.' }; Start-Process -FilePath $index } catch { Write-Host ('Could not update the site: ' + $_.Exception.Message); exit 1 } }"
if errorlevel 1 (
  echo Check your internet connection and try again.
  pause
)
endlocal
