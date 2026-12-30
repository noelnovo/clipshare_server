# Windows Installation

The Windows clipboard watcher must run in the logged-in user's desktop
session. Install Plusboard for the current user and let it start from the
**Startup** folder. Do not install it as a Windows service: service sessions
cannot reliably receive the interactive clipboard notifications.

## Maintainer builds

To generate an installer without publishing a release, open the repository's
GitHub Actions page, select the **Release** workflow, choose **Run workflow**,
and select the branch. The `Generate Windows installer` job uploads a versioned
installer artifact that can be downloaded from that workflow run.

When a `release/<version>` pull request is merged into `main`, the same job
runs automatically. The release job then downloads its installer artifact and
publishes it together with the Linux and Windows binaries.

## Recommended: installer

1. Download `plusboard-<version>-windows-installer.exe` from the release page.
2. Run the installer and approve the administrator prompt. Administrator
   access is required to configure the Windows Firewall rules.
3. It installs to `%LOCALAPPDATA%\Plusboard`.
4. On a fresh install it runs `plusboard setup`, which creates
   `%APPDATA%\plusboard\config.toml`, a private CA, the certificate of this PC
   and one for a phone, as a QR (`%APPDATA%\plusboard\certs\android-client.png`)
   and as a `.p12`. TLS is on, with hostname checking off because addresses
   change. The last page of the installer offers to show the QR: scan it with
   the Android app.
5. The fresh config enables both LAN service and `[wifi_direct] role = "host"`,
   so Android devices can join the Windows P2P group. The API is kept on
   `127.0.0.1`, and logs go to `%APPDATA%\plusboard\logs\plusboard.log`.
6. The installer adds a `Plusboard` shortcut to the Startup folder of the
   current user, and starts Plusboard. You can turn it off in Task Manager,
   under **Startup apps**.

It installs two programs. `plusboard.exe` is the command line, and
`plusboardw.exe` is the same program without a console window, for the
background.

The scenario matrix and Android pairing steps are in
[`connectivity-scenarios.md`](connectivity-scenarios.md).

Upgrades keep the config and the certificates. They also remove the scheduled
task, the script and the firewall rules for each port that versions up to 2.3.0
used. To uninstall, open **Settings → Apps**. `%APPDATA%\plusboard` is kept, so
that settings and certificates are not lost.

An upgrade does not turn TLS on for an existing config. Existing installations
can follow the [mTLS setup](configuration.md#mutual-tls-mtls) steps after the
plain Wi-Fi Direct baseline has been verified.

To install without any window, run the installer with `/S`. Add `/D=C:\path` at
the end, without quotes, to choose the directory.

Check that the daemon is running:

```powershell
Get-Process plusboardw
```

## Without the installer

Put `plusboard.exe` in a directory of your own, create the config and the
certificates once, and start it from a terminal:

```powershell
.\plusboard.exe setup
.\plusboard.exe daemon
```

This keeps the terminal open. The installer is the way to run it in the
background. Allow it through the firewall as shown below.

## LAN firewall

The installer allows `plusboard.exe` and `plusboardw.exe` to receive connections,
with an inbound rule called `Plusboard` for each. They cover all profiles,
because Windows treats Wi-Fi Direct as a public network.

If you use Plusboard without the installer, or the rules were removed, open the
ports from an elevated PowerShell window:

```powershell
New-NetFirewallRule -DisplayName "Plusboard TCP 40403" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 40403 -Profile Private
New-NetFirewallRule -DisplayName "Plusboard UDP 40404" -Direction Inbound -Action Allow -Protocol UDP -LocalPort 40404 -Profile Private
New-NetFirewallRule -DisplayName "Plusboard Wi-Fi Direct" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 40403 -RemoteAddress 192.168.137.0/24 -Profile Any
```

Use the `Private` profile on a trusted home or office LAN. Do not expose these
ports on public networks. Remove the rules later with:

```powershell
Remove-NetFirewallRule -DisplayName "Plusboard*"
```

## Stop and start

```powershell
Stop-Process -Name plusboardw
& "$env:LOCALAPPDATA\Plusboard\plusboardw.exe" daemon
```

## Troubleshooting

- **Plusboard does not start when you log in:** check that it is enabled in Task
  Manager, under **Startup apps**. Running the installer again restores it.
- **It starts and closes:** read `%APPDATA%\plusboard\logs\plusboard.log`, or run
  `plusboard.exe daemon` in a terminal to see the error.
- **The daemon runs but the phone cannot connect:** verify the daemon process,
  allow TCP `40403` on the Wi-Fi Direct group subnet, check that the Windows
  `Local Area Connection*` Wi-Fi Direct adapter is up, and confirm the Android
  peer has joined the group. A Wi-Fi Direct connection does not require the
  phone and PC to share an infrastructure LAN.
- **The P2P group forms and the phone gets `192.168.137.x`, but TCP to
  `192.168.137.1:40403` times out:** remove stale firewall **Block** rules for
  `plusboard.exe`. Wi-Fi Direct is classified as a Public network, and a Block
  rule beats the allow rules. Check with
  `netsh advfirewall firewall show rule name="plusboard.exe" verbose` and
  delete the block rule:
  `netsh advfirewall firewall delete rule name="plusboard.exe" dir=in action=block program="%LOCALAPPDATA%\Plusboard\plusboard.exe"`.
  The installer removes the block rules of both programs. Running it again is
  the easiest fix. For `plusboardw.exe`, use its name in the commands.
- **The clipboard is not captured:** run Plusboard from the same Windows account
  that owns the desktop, and not as a service.
