# Installs Plusboard over an old version, checks the result and uninstalls it.
# It replaces the Plusboard of the current user: it is meant for CI.
param([Parameter(Mandatory)][string]$Installer)
$ErrorActionPreference = 'Stop'

$program = "$env:LOCALAPPDATA\Plusboard"
$data = "$env:APPDATA\plusboard"
$shortcut = Join-Path ([Environment]::GetFolderPath('Startup')) 'Plusboard.lnk'
$connect = Join-Path ([Environment]::GetFolderPath('Programs')) 'Connect to Plusboard.lnk'
$key = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\Plusboard'

function Check([string]$what, [bool]$ok) {
    if (-not $ok) { throw "FAILED: $what" }
    Write-Host "ok: $what"
}
function Rules { @(Get-NetFirewallRule -DisplayName 'Plusboard*' -ErrorAction SilentlyContinue) }
function Addresses { @(Rules | Get-NetFirewallAddressFilter | ForEach-Object { $_.RemoteAddress }) }
function Task { Get-ScheduledTask -TaskName Plusboard -ErrorAction SilentlyContinue }
function Install([string[]]$options = @()) {
    $p = Start-Process $Installer (@('/S') + $options) -PassThru
    Check 'the installer ends by itself' $p.WaitForExit(120000)
    Check "the installer succeeds (exit code $($p.ExitCode))" ($p.ExitCode -eq 0)
}

function WaitForPlusboard {
    for ($i = 0; $i -lt 60; $i++) {
        $p = Get-Process plusboardw -ErrorAction SilentlyContinue
        if ($p) { Check 'one Plusboard is running' (@($p).Count -eq 1); return $p.Id }
        Start-Sleep -Milliseconds 500
    }
    throw 'FAILED: Plusboard was not started'
}

# What versions up to 2.3.0 leave behind, and a declined firewall prompt.
New-Item $program -ItemType Directory -Force | Out-Null
Set-Content "$program\run-plusboard.vbs" "' old"
schtasks.exe /Create /TN Plusboard /TR notepad.exe /SC ONLOGON /RL LIMITED /F | Out-Null
New-NetFirewallRule -DisplayName 'Plusboard UDP Beacon 40404' -Direction Inbound -Action Allow -Protocol UDP -LocalPort 40404 | Out-Null
New-NetFirewallRule -DisplayName 'plusboard.exe' -Direction Inbound -Action Block -Program "$program\plusboard.exe" | Out-Null

Install
Check 'the old task is gone' ($null -eq (Task))
Check 'the old script is gone' (-not (Test-Path "$program\run-plusboard.vbs"))
$rules = Rules
Check 'there is one allow rule for each program' ($rules.Count -eq 2 -and -not ($rules | Where-Object Action -ne 'Allow'))
Check 'no key of a phone is left' (-not (Test-Path "$data\certs\android-client*"))
Check 'other devices can be added later' ((Test-Path "$program\connect.exe") -and (Test-Path $connect))
Check 'only the local network can connect' (-not (Addresses | Where-Object { $_ -ne 'LocalSubnet' }))
Check 'TLS is on' ((Get-Content "$data\config.toml" -Raw) -match '(?s)\[tls\]\s+enabled = true')
Check 'it is listed in the installed apps' ((Get-ItemProperty $key).DisplayName -eq 'Plusboard')
$link = (New-Object -ComObject WScript.Shell).CreateShortcut($shortcut)
Check 'it starts at login' ($link.TargetPath -eq "$program\plusboardw.exe" -and $link.Arguments -eq 'daemon')

$first = WaitForPlusboard
Start-Sleep 5
& "$program\plusboard.exe" status
Check 'the background program answers' ($LASTEXITCODE -eq 0)

Add-Content "$data\config.toml" '# mine'
$before = (Get-FileHash "$data\config.toml").Hash
$ca = (Get-FileHash "$data\certs\ca.pem").Hash
Install
Check 'installing over a running Plusboard keeps the config' ((Get-FileHash "$data\config.toml").Hash -eq $before)
Check 'and the certificates' ((Get-FileHash "$data\certs\ca.pem").Hash -eq $ca)

Check 'and starts the new one' ((WaitForPlusboard) -ne $first)

Install '/WIFIDIRECT=1'
Check 'Wi-Fi Direct can be turned on later' ((Get-Content "$data\config.toml" -Raw) -match '(?s)\[wifi_direct\]\s+enabled = true')
Check 'and gets through the firewall' ([bool](Addresses | Where-Object { $_ -like '192.168.137.0*' }))
Install '/WIFIDIRECT=0', '/ENCRYPT=0'
Check 'encryption can be turned off' ((Get-Content "$data\config.toml" -Raw) -match '(?s)\[tls\]\s+enabled = false')
Check 'the certificates are kept' ((Get-FileHash "$data\certs\ca.pem").Hash -eq $ca)

# _? makes the uninstaller run in place, so that it can be waited for.
Start-Process "$program\uninstall.exe" "/S _?=$program" -Wait
Check 'the program is stopped' ($null -eq (Get-Process plusboardw -ErrorAction SilentlyContinue))
Check 'the programs are gone' (-not (Test-Path "$program\plusboard*.exe"))
Check 'the firewall rules are gone' ((Rules).Count -eq 0)
Check 'the shortcuts are gone' (-not (Test-Path $shortcut) -and -not (Test-Path $connect))
Check 'it is not listed any more' (-not (Test-Path $key))
Check 'the config is kept' (Test-Path "$data\config.toml")
