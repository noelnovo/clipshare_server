# Desktop configuration

This document is the reference for every configuration option in the Plusboard
server. There is only one config file; it lives at:

On Linux and other Unix systems:

```text
$HOME/.config/plusboard/config.toml
```

On Windows, the default is `%APPDATA%\plusboard\config.toml`. The
`PLUSBOARD_CONFIG` environment variable can still override the default on any
platform.

- Generate the default file with `plusboard config --init`.
- Re-save the current effective config with `plusboard config`.
- A missing file silently falls back to defaults; the file and its directory
  are created with `0700` permissions.

## Full reference

| key | type | default | description |
|-----|------|---------|-------------|
| `device_name` | string | hostname | The name this daemon announces. Shown in `hello`, `status`, and mDNS/beacon discovery. The Android app's "device name" is the analogous setting. |
| `mdns` | bool | `true` | **Deprecated.** Use `[discovery] mdns` instead. Kept for backward compatibility. |
| `broadcast` | int (seconds) | `5` | Interval of the UDP discovery beacon. `<= 0` falls back to 5s. |
| `watch` | int (milliseconds) | `300` | Fallback clipboard poll interval, used only when platform change-events are unavailable. Values `< 50` are clamped back to `300`. |
| `token` | string | `""` | Optional shared secret. When set, clients must pass `?token=` on the WebSocket URL (the Android app and desktop peers do this automatically). Empty = no token check. **Security note:** without TLS the token travels in plaintext (URL and never again in the beacon). Prefer mTLS (`[tls]`). |
| `peers` | []string | `[]` | Desktop-to-desktop relay targets: `host[:port]`. Each is dialed out and retried with backoff. Used to relay clipboard data between two desktops. |
| `max_image_bytes` | int | `10485760` | Images larger than this are dropped at broadcast time instead of being sent. 0 or negative falls back to 10 MiB. |
| `max_message_bytes` | int | `10485760` | Maximum WebSocket message size allowed from clients. 0 or negative falls back to 10 MiB. |
| `server.port` | int | `40403` | WebSocket listen port. |
| `server.bind` | string | `"0.0.0.0"` | WebSocket listen address. Use `127.0.0.1` to accept only local connections. |
| `wifi_direct.enabled` | bool | `true` | Advertise on Wi-Fi Direct. Windows starts an autonomous group-owner advertisement; Linux advertises on a P2P interface created by the OS. |
| `wifi_direct.interfaces` | []string | `[]` | Optional exact Linux P2P interface names. Empty uses P2P names and common Android/Windows P2P address ranges. |
| `api.port` | int | `40405` | Localhost control API port. |
| `api.bind` | string | `"127.0.0.1"` | Localhost control API bind address. |
| `connection.mode` | string | `"discover"` | How this daemon finds and trusts peers. `"discover"` or `"whitelist"` (below). |
| `connection.whitelist` | table array | `[]` | Allowed devices in whitelist mode: `{ name = "...", ip = "..." }`. |
| `tls.enabled` | bool | `false` | Enable mutual TLS on the WebSocket server (and `wss://` outbound peer dials). |
| `tls.ca` | string | `<config-dir>/certs/ca.pem` | The private CA (trust root) both sides must share. |
| `tls.cert` | string | `<config-dir>/certs/server.pem` | This device's certificate (CN = your device name). |
| `tls.key` | string | `<config-dir>/certs/server.key` | This device's private key (permissions `0600`). |
| `tls.verify_hostname` | bool | `true` | Require the server certificate's SANs to match the dialed address on outbound peer dials. Set `false` to trust the CA chain alone so certificates keep working after a wifi/DHCP change. |

### Discovery

The `[discovery]` section controls how the daemon announces itself on the LAN.
It only has effect when `connection.mode = "discover"`.

| key | type | default | description |
|-----|------|---------|-------------|
| `discovery.mdns` | bool | `true` | Advertise via mDNS as `_plusboard._tcp`. |
| `discovery.beacon` | bool | `true` | Send UDP broadcast beacons. |
| `discovery.beacon_port` | int | `40404` | UDP beacon destination port. Must match the Android client's "Beacon port" setting if changed. |
| `discovery.beacon_addr` | string | `"255.255.255.255"` | UDP beacon destination address. |

### Wi-Fi Direct

On Windows, the daemon advertises as a Wi-Fi Direct peer and autonomous group
owner using the Windows Wi-Fi Direct API. An Android client can discover the
Windows computer by its Windows computer name, form a P2P group, and connect to
the daemon's WebSocket listener on TCP `40403`. The ordinary `_plusboard._tcp`
mDNS advertisement also starts on the P2P interface after the group is formed.

On Linux, the daemon still advertises only on a Wi-Fi Direct interface that
has already been created by the operating system. Android-to-Android uses the
Android Wi-Fi P2P service advertisement. Android's Bonjour P2P service
discovery and Windows' Wi-Fi Direct Services discovery are different protocols,
so the Windows/Android path uses peer discovery and the configured computer
name instead of that service-record exchange.

#### Require mTLS for Wi-Fi Direct

Plusboard's TLS setting applies to the daemon's WebSocket endpoint on **all**
transports (LAN and Wi-Fi Direct); there is not a separate P2P port or TLS
setting. Enable it on the server before connecting an Android client:

```toml
[wifi_direct]
enabled = true

[server]
bind = "0.0.0.0"
port = 40403

[tls]
enabled = true
verify_hostname = false
```

The Windows installer does this if you tick **Wi-Fi Direct**, and adds the
firewall rule. With encryption it also creates the private CA and the identity
of the server, and shows a QR code to scan with the Android app. The settings of
an existing config are kept unless you choose to change them.

Windows classifies the Wi-Fi Direct interface as a Public network. If a previous
firewall prompt for `plusboard.exe` was declined, Windows may have created a
**Block** rule for the Public profile, which takes precedence over the allow
rules and makes TCP `40403` time out even though the P2P group is formed. The
installer removes that block rule and allows both of its programs, `plusboard.exe` and
`plusboardw.exe`. For
an existing install, check and remove it manually:

```powershell
netsh advfirewall firewall show rule name="plusboard.exe" verbose
netsh advfirewall firewall delete rule name="plusboard.exe" dir=in action=block program="$env:LOCALAPPDATA\Plusboard\plusboard.exe"
netsh advfirewall firewall add rule name="Plusboard" dir=in action=allow program="$env:LOCALAPPDATA\Plusboard\plusboardw.exe" profile=any
```

For an existing Windows or Linux server, create one CA and issue the server and
Android client certificates from that server's config directory:

```sh
plusboard cert init                                  # only if this server has no CA yet
plusboard cert issue --name desktop --type server
plusboard cert issue --name pixel-9 --type client
plusboard cert qr --name pixel-9 --type client --out pixel-9-client.png
```

Do not run `cert init` again if you already have certificates; existing clients
trust the current CA. Enable `tls.enabled = true` in the daemon config and
restart it. Import `pixel-9-client.png` with **Scan client secret** (or export
the `.p12` with `plusboard cert export` and select it in the app). The Android
client's TLS switch must also be on. The imported bundle contains the client's
private key, its CA-signed client certificate, and the server CA; the server
rejects clients without a certificate signed by that CA.

`verify_hostname = false` is required for dynamically assigned P2P addresses
unless the server certificate contains the exact group-owner IP in its SAN. It
still validates the certificate chain against the CA. Android's **Verify
hostname** option is separate and should also be off for a dynamically assigned
P2P address.

For Android-to-Android, put the group-owner phone in **Server** mode, enable its
Server TLS option, and scan that phone's **Show client secret** QR on the other
phone. The receiving phone is the **Client** and must enable Client TLS. The
server phone issues the client's identity from its own CA, just as the desktop
CLI does.

> Android's Client TLS preference currently applies to all discovered
> transports. Turning it on secures LAN connections as well as Wi-Fi Direct.
> Transport-specific mTLS enforcement is being completed after the P2P
> connection path is verified.

Automatic interface detection recognizes interface names containing `p2p`, `Wi-Fi Direct`,
or `WiFi Direct`, plus the common `192.168.49.0/24` and `192.168.137.0/24`
group ranges. For other drivers, configure the exact interface name:

```toml
[wifi_direct]
enabled = true
interfaces = ["my-p2p-interface"]
```

Wi-Fi Direct link encryption does not replace Plusboard authentication. The
Android app requires mTLS for its Wi-Fi Direct WebSocket connections; enable
`tls.enabled` on the server and issue/import a client identity. Set
`tls.verify_hostname = false` when the P2P address is dynamically assigned.

### Timing

The `[timing]` section exposes timeouts and intervals. Defaults match the
previous hardcoded values; change only if you know you need to.

| key | type | default | description |
|-----|------|---------|-------------|
| `timing.hello_timeout` | duration | `"5s"` | Max time to wait for a client's hello message. |
| `timing.write_timeout` | duration | `"3s"` | Max time to wait when writing to a WebSocket. |
| `timing.peer_keepalive` | duration | `"30s"` | Interval between peer ping messages. |
| `timing.peer_backoff_initial` | duration | `"1s"` | Initial reconnect delay for outbound peers. |
| `timing.peer_backoff_max` | duration | `"30s"` | Max reconnect delay for outbound peers. |
| `timing.echo_window` | duration | `"30s"` | How long loop-protection remembers the last local broadcast. |
| `timing.one_shot_timeout` | duration | `"120s"` | How long `plusboard send` (one-shot) waits for a client. |
| `timing.one_shot_grace` | duration | `"5s"` | How long a one-shot server stays up after delivering. |
| `timing.watch_remote_timeout` | duration | `"120s"` | Default timeout for `plusboard watch`. |

### Clipboard (Linux only)

The `[clipboard]` section selects the clipboard backend on Linux. Windows
ignores this section because it uses the system clipboard API directly.

| key | type | default | description |
|-----|------|---------|-------------|
| `clipboard.backend` | string | `"auto"` | `"auto"` detects Wayland or X11; `"wayland"`, `"xclip"`, or `"xsel"` forces a specific backend. |

When `backend = "auto"` the daemon tries, in order:

1. `wl-copy` / `wl-paste` if `WAYLAND_DISPLAY` is set.
2. `xclip`
3. `xsel`

### Log

The `[log]` section controls where and how verbosely the daemon logs.

| key | type | default | description |
|-----|------|---------|-------------|
| `log.level` | string | `"info"` | `"debug"`, `"info"`, `"warn"`, or `"error"`. Messages below the level are suppressed. `"debug"` is the most verbose (per-peer retries, per-write details). |
| `log.file` | string | `""` | Log file path. Empty logs to stderr (the default for systemd/service users). A non-empty path is opened append-only with `0600` permissions. |

### Linux clipboard setup

Most modern distributions already ship one of the supported tools. If none is
installed, pick one:

**Wayland:**
```sh
# Debian/Ubuntu
sudo apt install wl-clipboard

# Fedora
sudo dnf install wl-clipboard

# Arch
sudo pacman -S wl-clipboard
```

**X11:**
```sh
# Debian/Ubuntu
sudo apt install xclip

# Fedora
sudo dnf install xclip

# Arch
sudo pacman -S xclip
```

If you want to force a specific backend (e.g. you have both Wayland and X11
tools installed but prefer `xclip`):

```toml
[clipboard]
backend = "xclip"
```

### Fixed values

- Service type `_plusboard._tcp` and WebSocket path `/ws` are not configurable.
- The beacon advertises `name`, `port`, and `tls` only — the shared token is
  deliberately **not** broadcast (plaintext leak on the LAN).

## Connection mode

`connection.mode` has the same two options on the desktop server and the
Android app, so the semantics match on both ends. Configure the same mode and
whitelist on both apps.

### `discover` (default)

- Desktop: advertises over mDNS and UDP beacons; accepts any client that
  passes the token (if set) and TLS (if enabled).
- Android: scans the LAN and auto-connects to the first discovered device.

### `whitelist`

- Desktop: **stops advertising** (invisible on the LAN) and rejects any
  client whose source IP **and** `hello` name do not match an entry. An entry
  matches on **either** `name` **or** `ip`.
- Android: stops scanning; connects directly to each whitelisted IP and
  verifies the server's `hello` name against the entry.

The whitelist is the per-device allowlist for both ends — configure the same
entries (device names must match each device's `device_name`) on both apps.

```toml
[connection]
mode = "whitelist"
whitelist = [
  { name = "desktop", ip = "192.168.1.10" },
  { name = "phone1",  ip = "192.168.1.50" },
]
```

## Mutual TLS (mTLS)

When `tls.enabled = true`:

- The server presents its certificate (`tls.cert`/`tls.key`) and **requires**
  a client certificate signed by `tls.ca` — clients without one are rejected
  at the TLS handshake.
- The Android app (and desktop peers) present their own CA-signed client
  certificate and verify the server against the same CA.
- Hostname/IP-address verification is controlled by `tls.verify_hostname`
  (default `true`, strict). When it is `false`, the server's SAN IPs are
  ignored and trust rests solely on the CA, so a device stays connectable
  across wifi/DHCP changes without re-issuing certificates. Chain validation
  still runs — only a certificate signed by the shared CA is accepted.
- The UDP beacon advertises `tls=true` so clients automatically use `wss://`.

The short way creates what is missing and shows a QR code for the phone:

```sh
plusboard setup --tls=true          # CA and server certificate, and turns TLS on
plusboard pair                      # a QR code for a new phone
plusboard pair --file laptop.p12    # or a file for another computer
```

Restart the daemon after `setup`. `pair` makes a new certificate each time and
keeps no copy of its key. On the other computer, import the file with
`plusboard setup --tls=true --peer <address of this one> --peer-cert laptop.p12`,
and then delete it. It is stored in `certs/peers/` and used only for that address,
so each computer keeps its own CA.

To do it step by step, use the `plusboard cert` subcommands:

```sh
plusboard cert init                                   # create the private CA
plusboard cert issue --name desktop --type server     # server cert (auto SAN IPs)
plusboard cert issue --name phone1  --type client     # phone client cert
plusboard cert export --name phone1 --type client     # -> phone1-client.p12
plusboard cert qr --name phone1 --type client         # print a QR the app can scan
```

Import the `.p12` (or scan the QR) on the phone. Set the same values for
`tls.ca`/`tls.cert`/`tls.key` here. The `.p12` password is `plusboard`
(exported in the legacy 3DES PKCS#12 format for Android compatibility — treat
the file like a secret).

**Trusting multiple CAs (daemon-to-daemon TLS without re-pairing Android):**
Each daemon can keep its own CA so already-paired Android clients stay valid,
and additionally trust a peer's CA for the daemon-to-daemon link:

```sh
plusboard cert trust /path/to/peer/certs/ca.pem   # append peer's CA to local ca.pem
```

The foreign CA is appended to the local `ca.pem` (kept as the first
certificate, so issuing still uses the local CA) only if not already present.
Restart the daemon afterwards. No config change is needed because `tls.ca`
already points at `ca.pem`, which `LoadPool` reads as a multi-certificate
bundle. Repeat on the other daemon with the first daemon's CA.

The QR payload uses a compact gzip-compressed envelope of the key, leaf
certificate and CA (all in DER) instead of the raw `.p12`, keeping the QR small
enough to scan reliably. The app rebuilds the PKCS#12 bundle locally and
auto-trusts the CA, so a single scan installs the private key for mutual TLS
and trusts the server.

**Network independence:** set `tls.verify_hostname = false` so clients do not
check the certificate against the dialed IP. You can then move between
wifi/DHCP networks without re-issuing the server certificate or re-importing
anything on the phone. The cert only needs to stay within its validity window
and be signed by the same CA. (Keep the default `true` if you want strict
hostname matching.)

## Environment variables

| variable | description |
|----------|-------------|
| `PLUSBOARD_CONFIG` | Full path to the config file, overriding the default location. |

## Example config

```toml
device_name = "desktop"
mdns = true
broadcast = 5
watch = 300
token = ""
peers = []
max_image_bytes = 10485760
max_message_bytes = 10485760

[connection]
mode = "discover"
whitelist = []

[server]
port = 40403
bind = "0.0.0.0"

[api]
port = 40405
bind = "127.0.0.1"

[discovery]
mdns = true
beacon = true
beacon_port = 40404
beacon_addr = "255.255.255.255"

[clipboard]
backend = "auto"

[log]
level = "info"
file = ""

[timing]
hello_timeout = "5s"
write_timeout = "3s"
peer_keepalive = "30s"
peer_backoff_initial = "1s"
peer_backoff_max = "30s"
echo_window = "30s"
one_shot_timeout = "120s"
one_shot_grace = "5s"
watch_remote_timeout = "120s"

[tls]
enabled = false
ca = "/home/you/.config/plusboard/certs/ca.pem"
cert = "/home/you/.config/plusboard/certs/server.pem"
key = "/home/you/.config/plusboard/certs/server.key"
verify_hostname = true
```

## Behavior notes

- **Loop protection:** the daemon never rebroadcasts content it wrote to the
  clipboard itself (received images/text are not echoed back).
- `plusboard daemon --no-watch` disables the outgoing clipboard watcher: the
  daemon still receives and writes remote content, but never broadcasts local
  changes.
- The clipboard backend requires `wl-copy`/`wl-paste` (Wayland) or
  `xclip`/`xsel` (X11) on Linux, and supports images via `image/png` targets.
