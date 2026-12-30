---
title: Privacy policy
summary: What Plusboard does with what you copy, where it is stored and how to delete it.
date: 2026-12-30
---

This policy is for the Plusboard app for Android (`dev.noelnovo.plusboard`), the Plusboard program for Windows and
Linux, and this website. Plusboard is made by Noel Novo, called "the developer" below.

**In short:** Plusboard sends what you copy to your own devices, and to nobody else. There is no account, no
Plusboard server, no ads and no analytics. The developer cannot see what you copy.

## What the app uses

| Data | What for |
| --- | --- |
| Text and images that you copy | To send them to the devices you connected, and to show them in the history. What you copy can be personal, such as a password, a code or an address. Plusboard does not filter it. |
| The name of your device | So that your other devices can show it. At first it is the model of your phone. You can change it in the settings. |
| Network addresses and names of your devices | To find them and connect to them. |
| Certificates, keys and the optional shared token | To encrypt the connection and to check who connects. |
| Technical log | To find problems. It has times, device names, network addresses, the size of what was sent, and errors. It does not have the text or images you copied. In the Android app up to 1.3.0, and in the desktop program, a shared token can appear in the address of a connection. |

## When it reads the clipboard

- While Plusboard is open on the screen, connected or not, it reads new things you copy. It sends them only if a device is connected.
- In the background, only if you turn on **background capture**. See the next part.
- On Windows and Linux, while the program is running.

## Background capture and the accessibility permission

Android 10 and later do not let an app read the clipboard in the background. If you turn on background capture,
Plusboard uses Android's accessibility service for one purpose: to notice that you copied something in another app,
and send it to your devices.

To do that, it receives events from the screen. It uses two of them: the text you select, and the message that
Android shows when something is copied. The last text you selected stays in memory, not in a file. It is sent only
if you copy it while a device is connected. Plusboard does not record what you type, and it does not control your phone.

Background capture is off until you turn it on. From version 1.4.0, the app also asks you to agree first. You can turn it off at any time in Android's accessibility settings.
The rest of the app works without it.

## Other permissions

- **Camera:** only to scan the QR code that pairs two devices. The picture is read on the phone and is not saved.
- **Nearby devices, or location on Android 12 and earlier:** Android asks for this to connect two devices over Wi-Fi Direct. Plusboard does not find out or store where you are.
- **Network and Wi-Fi:** to find your devices and connect to them.
- **Notifications:** to show that Plusboard is running, and when it needs something from you.

## Who receives your data

What you copy goes only to the devices you connect. If a phone or computer works as the server, it passes what it receives
on to the other devices connected to it. The developer does not receive, sell or share your data.

Two companies can handle data outside Plusboard:

- **Google, for Android backups, only up to version 1.3.0 of the app.** In those versions Android can save the app's data in your Google account, if backup is on in your phone's settings. That can include the history, the settings and the certificates. From version 1.4.0 the app keeps its data out of Android backups.
- **Google Play, if you install the app from there.** Google can give the developer statistics and crash reports, without what you copied. Google's own [privacy policy](https://policies.google.com/privacy) applies to both.

If you share the log or a certificate with the share button, it goes to the app or person you choose.

## How it is protected

With TLS turned on, or over Wi-Fi Direct, what you copy travels encrypted. **Without TLS it is sent as plain text**, and
others on the same network could read it. Turn on TLS on both devices, and use it always on networks that you share
with other people.

While device discovery is on, Plusboard tells the local network its device name, its system, its port and whether it uses TLS. If you enter an
address outside your network, the data also travels over the internet.

On the phone, the history, settings and certificates are in the private storage of the app, which other apps cannot
read. They have no extra encryption of their own.

## How long it is kept, and how to delete it

- **History on the phone:** the last 50 things, unless you choose another number from 5 to 1,000. The oldest are deleted by themselves. Tap **Clear** in the history to delete everything.
- **Log on the phone:** a file of about 256 KB, unless you change its size. The oldest lines are deleted by themselves. Tap **Clear** in the log to delete it.
- **Settings and certificates on the phone:** until you delete them.
- **All of it:** uninstall the app, or clear its storage in Android's settings. Copies in an Android backup, from version 1.3.0 or earlier, are deleted from your Google account.
- **Windows and Linux:** the program keeps no history. It stores its settings and certificates until you delete them. If you use the command `plusboard send`, the start of that text is written to the program's log.

What you already sent stays on the other device until you delete it there. The developer has no copy to delete.

## This website

This website has no cookies of its own, no ads and no analytics. Cloudflare delivers it and handles technical data such as your IP
address for that; see its [privacy policy](https://www.cloudflare.com/privacypolicy/). The downloads and the code are on GitHub, which has its own
[privacy statement](https://docs.github.com/site-policy/privacy-policies/github-privacy-statement).

## Children

Plusboard is a tool for a general audience. It is not made for children, and it does not knowingly collect data from them.

## Questions and changes

For questions about privacy, [open an issue](https://github.com/noelnovo/plusboard_android/issues/new/choose). Issues are public, so do
not write personal data in them. Report security problems [in private](https://github.com/noelnovo/plusboard_android/security/advisories/new).

If Plusboard starts to handle data in another way, this page is updated. All earlier versions of this page
are in the [public history](https://github.com/noelnovo/plusboard_server/commits/main/site/content/privacy.md).
