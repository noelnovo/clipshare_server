# Windows server ↔ Android Client over Wi-Fi Direct with mTLS

Secure direct link. The phone keeps mobile data for internet while Plusboard
uses the P2P group. Only a client with a certificate from this server's CA can
connect.

## Server prerequisites

Windows daemon 2.2.0 or later. It advertises as a Wi-Fi Direct autonomous
group owner. Required config in `%APPDATA%\plusboard\config.toml`:

```toml
[server]
bind = "0.0.0.0"
port = 40403

[wifi_direct]
enabled = true

[tls]
enabled = true
verify_hostname = false
```

`verify_hostname = false` allows the dynamic group-owner IP
(`192.168.137.1` by default). Chain validation against `[tls].ca` still runs.

Firewall (installed automatically on fresh installs and upgrades):

- `Plusboard WiFi Direct TCP 40403` — `profile=any remoteip=localsubnet`
- `Plusboard WiFi Direct P2P TCP 40403` — `profile=any remoteip=192.168.137.0/24`

## Issue the Pixel identity once per phone

Run on Windows. Do not re-run `cert init` if a CA already exists.

```powershell
plusboard cert list
plusboard cert issue --name pixel-9 --type client
plusboard cert export --name pixel-9 --type client --out "$env:APPDATA\plusboard\certs\pixel-9-client.p12"
plusboard cert qr --name pixel-9 --type client --out "$env:APPDATA\plusboard\certs\pixel-9-client.png"
```

What you share:

- `pixel-9-client.png` — scan with Android **Scan client secret**
- `pixel-9-client.p12` — import with Android **Select client secret**, password `plusboard`

Keep `ca.key` and `server.key` on Windows. The bundle contains the client
private key, client certificate, and CA certificate.

## Android Client steps

1. Client mode, server host blank, server port `40403`.
2. Enable **Wi-Fi Direct** and **TLS (wss)**.
3. Import the client credential first, then save.
4. Wi-Fi radio on, no access-point join required.
5. Start sync. The app refuses P2P without TLS + imported client cert
   (Android 1.1.6+).

## Verify

Windows log `%APPDATA%\plusboard\logs\plusboard.log` should show:

```text
wss server listening on 0.0.0.0:40403
mdns: advertising <HOST>._plusboard._tcp on port 40403 (tls=true)
wifi direct: Windows peer advertiser status: Started
wifi direct: advertising <HOST> on 192.168.137.1
wifi direct: Windows peer connected (status=Connected)
```

Android shows connected over `wifi_direct`, then use **Text to push →
Send to server**.

> Status: verified end-to-end on Windows 11 with a Pixel 9 (server 2.2.2):
> Windows pairs the Android peer over WPS push-button, the phone receives a
> `192.168.137.x` address, and the `wss://192.168.137.1:40403` session carries
> clipboard data over mTLS. No infrastructure LAN is required.
>
> If the P2P group forms but TCP to `192.168.137.1:40403` still times out,
> check for stale Windows Firewall **Block** rules for `plusboard.exe`.
> Wi-Fi Direct networks are classified as Public, and block rules take
> precedence over allow rules:
>
> ```powershell
> netsh advfirewall firewall show rule name="plusboard.exe" verbose
> netsh advfirewall firewall delete rule name="plusboard.exe" dir=in action=block program="$env:LOCALAPPDATA\Plusboard\plusboard.exe"
> netsh advfirewall firewall add rule name="Plusboard daemon" dir=in action=allow program="$env:LOCALAPPDATA\Plusboard\plusboard.exe" profile=any
> ```
>
> These Block rules are created when Windows asks whether to allow
> `plusboard.exe` on a Public network and the prompt is declined. The installer
> removes them and adds the per-program allow rule automatically.
