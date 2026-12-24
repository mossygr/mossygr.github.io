---
key: magentatv-kodi
lang: en
type: guide
title: "MagentaTV Greece on Kodi: a step-by-step guide for every device"
description: "How to install the unofficial MagentaTV GR add-on on Windows, Android TV, macOS, Linux, LibreELEC or Raspberry Pi, sign in with a QR code, and watch channels, replay and films."
date: "2026-12-24T12:00:00+02:00"
permalink: /en/posts/magentatv-kodi/
categories: [Raspberry Pi]
tags: [kodi, magentatv, raspberry pi, widevine]
image:
  path: /assets/img/magentatv-kodi/cover-1200.webp
  alt: "The main menu of the MagentaTV GR add-on in Kodi"
toc: true
---

I have a Greek MagentaTV subscription and wanted to watch it in Kodi on my Raspberry Pi, not in a browser, where the picture stuttered. That is how **MagentaTV GR** came about: an add-on that opens your own subscription directly in Kodi. Its menus are in Greek, and [step 7](#step-7) translates them.

> **Unofficial.** It is not affiliated with or approved by Deutsche Telekom, COSMOTE TELEKOM or MagentaTV. You need an active subscription. Check the terms of the service before you use it. If the service changes, the add-on may stop working.

## What you will end up with

- The channels in your package.
- Replay up to 7 days back, and "from the start" where the channel allows it.
- Films, series, documentaries, kids' titles and search.
- Greek subtitles for foreign sound, or Greek sound where there are no subtitles.

Titles that must be rented or bought are not shown. The add-on does not download or record programmes.

## What you need

1. **Kodi 21 (Omega) or newer.**
2. **An active MagentaTV subscription in Greece.** The German MagentaTV is a different service and will not work.
3. **The Telekom app on your phone**, signed in to your account. You will use it to scan the QR code.

### Which devices work

| Device | Status |
| --- | --- |
| Raspberry Pi 4 with Debian 13 or Raspberry Pi OS | **Tested.** This is where I use it |
| Windows, macOS, Android and Android TV, other Linux, LibreELEC | The add-on installs and the parts it needs exist, but **I have not tested it** |
| iPhone, iPad, Apple TV | No. There is no Widevine for Kodi on them |

If you try it on something else, let me know whether it played.

## Step 1: Install Kodi

Find your device. If you already have Kodi 21, go to [step 2](#step-2).

### Windows

1. Download the **64-bit installer** from [kodi.tv/download](https://kodi.tv/download/) and run it.
2. **Do not use the Microsoft Store version.** Widevine cannot be installed there, so channels will not play.

### macOS

From [kodi.tv/download](https://kodi.tv/download/), download the file for your processor: **ARM64** for a Mac with Apple Silicon, or **x86_64** for Intel. Open it and drag Kodi to Applications.

### Android and Android TV

1. Install Kodi from **Google Play**.
2. The first time it opens, **allow access to files**. Otherwise it will not see the zip.

Android already includes Widevine.

### Raspberry Pi OS, Debian and Ubuntu

```bash
sudo apt update
sudo apt install kodi kodi-inputstream-adaptive
```

The second package plays the stream. On these systems it comes from `apt`, not from inside Kodi. Run `kodi --version` to check that you have version 21 or newer, because older releases ship an older Kodi.

### LibreELEC

Kodi is already there. You need **LibreELEC 12** or newer, which includes Kodi 21.

## Step 2: Download the add-on {#step-2}

1. Download `plugin.video.magentagr-….zip` from the [Releases](https://github.com/mossygr/plugin.video.magentagr/releases/latest) page.
2. **Do not unzip it.** If your browser unzips files by itself, as Safari does, use another one.
3. Put it somewhere Kodi can see:

| Device | Where |
| --- | --- |
| Windows, macOS, Linux | Your downloads folder |
| Android phone or tablet | Downloads |
| Android TV | A USB stick |
| LibreELEC | A USB stick, or the shared Downloads folder over the network |

## Step 3: Allow unknown sources

Kodi does not accept add-ons from a file until you allow it once.

1. In Kodi's main menu choose **Add-ons**, then the **open box icon** at the top left.
2. Choose **Install from zip file**.

<figure><img src="/assets/img/magentatv-kodi/zip-menu-en-1200.webp" alt="Kodi's add-on browser with Install from zip file selected" width="1200" height="675" srcset="/assets/img/magentatv-kodi/zip-menu-en-480.webp 480w, /assets/img/magentatv-kodi/zip-menu-en-800.webp 800w, /assets/img/magentatv-kodi/zip-menu-en-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>Add-ons → open box → Install from zip file.</figcaption></figure>

3. A message says that unknown sources are disabled. Choose **Settings**.

<figure><img src="/assets/img/magentatv-kodi/unknown-off-en-1200.webp" alt="Kodi's message that installation from unknown sources is disabled, with Settings and OK buttons" width="1200" height="675" srcset="/assets/img/magentatv-kodi/unknown-off-en-480.webp 480w, /assets/img/magentatv-kodi/unknown-off-en-800.webp 800w, /assets/img/magentatv-kodi/unknown-off-en-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>You only see this the first time.</figcaption></figure>

4. Turn on **Unknown sources** and answer **Yes** to the warning.

<figure><img src="/assets/img/magentatv-kodi/unknown-on-en-1200.webp" alt="Settings, System, Add-ons, with the Unknown sources switch turned on" width="1200" height="675" srcset="/assets/img/magentatv-kodi/unknown-on-en-480.webp 480w, /assets/img/magentatv-kodi/unknown-on-en-800.webp 800w, /assets/img/magentatv-kodi/unknown-on-en-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>The switch should look like this, turned on.</figcaption></figure>

Take the warning seriously: an add-on can reach your files. Install only what you trust. You can turn this off again after the installation.

## Step 4: Install the zip

1. Go back and choose **Install from zip file** again.
2. Find the file. **Home folder** is your personal folder, and a USB stick appears under its own name.
3. Select the zip and choose **OK**.

<figure><img src="/assets/img/magentatv-kodi/zip-file-en-1200.webp" alt="The Install from zip file window with plugin.video.magentagr selected" width="1200" height="675" srcset="/assets/img/magentatv-kodi/zip-file-en-480.webp 480w, /assets/img/magentatv-kodi/zip-file-en-800.webp 800w, /assets/img/magentatv-kodi/zip-file-en-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>Select the zip as it is, without unpacking it.</figcaption></figure>

Kodi downloads everything else it needs. This takes an internet connection and a few seconds.

## Step 5: Sign in with a QR code

1. From the main menu go to **Add-ons → Video add-ons → MagentaTV GR**.

<figure><img src="/assets/img/magentatv-kodi/video-addons-en-1200.webp" alt="MagentaTV GR among Kodi's video add-ons" width="1200" height="675" srcset="/assets/img/magentatv-kodi/video-addons-en-480.webp 480w, /assets/img/magentatv-kodi/video-addons-en-800.webp 800w, /assets/img/magentatv-kodi/video-addons-en-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>If you see it here, the installation worked.</figcaption></figure>

2. Choose **Σύνδεση με QR (εφαρμογή Telekom)**, which means "Sign in with QR (Telekom app)".

<figure><img src="/assets/img/magentatv-kodi/sign-in-en-1200.webp" alt="The menu before signing in, with the QR sign-in and settings options in Greek" width="1200" height="675" srcset="/assets/img/magentatv-kodi/sign-in-en-480.webp 480w, /assets/img/magentatv-kodi/sign-in-en-800.webp 800w, /assets/img/magentatv-kodi/sign-in-en-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>Before you sign in there are only two options: sign in and settings.</figcaption></figure>

3. On your phone open the **Telekom app → profile picture → Είσοδος με κωδικό QR** ("Sign in with QR code").
4. Scan the screen. If you take too long, the code renews itself every two minutes.

<figure><img src="/assets/img/magentatv-kodi/qr-1200.webp" alt="The sign-in screen with instructions in Greek and a QR code, blurred in the photo" width="1200" height="675" srcset="/assets/img/magentatv-kodi/qr-480.webp 480w, /assets/img/magentatv-kodi/qr-800.webp 800w, /assets/img/magentatv-kodi/qr-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>I have blurred the code. Do not show yours to anyone.</figcaption></figure>

5. If your profile has a PIN, type it with the remote control. It is not stored.

Kodi counts as one of your subscription's devices. If you have reached the limit, remove one in the official app.

## Step 6: Install Widevine if asked

The stream is protected, and nothing plays without Widevine. Choose a channel and see what happens:

- **It plays:** you are done, go to the next step.
- **Google's licence appears:** read it and choose **Accept**. Kodi downloads and installs it for you. Expect this on Windows, macOS, Linux and LibreELEC.

### If that fails on Raspberry Pi OS

On my Raspberry Pi, Widevine came from `apt` and I pointed Kodi to it with a link:

```bash
sudo apt install libwidevinecdm0
mkdir -p ~/.kodi/cdm
ln -s /opt/WidevineCdm/gmp-widevinecdm/latest/libwidevinecdm.so ~/.kodi/cdm/
```

Close Kodi and open it again.

## Step 7: Watch {#step-7}

The add-on's menu in English:

| On screen | Meaning |
| --- | --- |
| Κανάλια | Channels |
| Replay TV · 7 ημέρες πίσω | Replay TV, 7 days back |
| Ταινίες | Films |
| Σειρές | Series |
| Ντοκιμαντέρ | Documentaries |
| Παιδικά | Kids |
| Αναζήτηση σε ταινίες και σειρές | Search films and series |
| Ρυθμίσεις | Settings |
| Αποσύνδεση | Sign out |

### Channels

Choose a channel to open it live. The context menu, which is the **C** key or a long press on OK, has its schedule and replay.

<figure><img src="/assets/img/magentatv-kodi/channels-1200.webp" alt="The add-on's channel list in Kodi" width="1200" height="675" srcset="/assets/img/magentatv-kodi/channels-480.webp 480w, /assets/img/magentatv-kodi/channels-800.webp 800w, /assets/img/magentatv-kodi/channels-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>You see the channels in your package.</figcaption></figure>

### Replay TV

Choose a channel, then a day, then a programme. Whatever is on right now is marked «από την αρχή», "from the start".

<figure><img src="/assets/img/magentatv-kodi/replay-days-1200.webp" alt="The replay days in Greek, from today to a week back" width="1200" height="675" srcset="/assets/img/magentatv-kodi/replay-days-480.webp 480w, /assets/img/magentatv-kodi/replay-days-800.webp 800w, /assets/img/magentatv-kodi/replay-days-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>Up to 7 days back. Σήμερα is today and Χθες is yesterday.</figcaption></figure>

<figure><img src="/assets/img/magentatv-kodi/replay-programmes-1200.webp" alt="One day's programmes with their times" width="1200" height="675" srcset="/assets/img/magentatv-kodi/replay-programmes-480.webp 480w, /assets/img/magentatv-kodi/replay-programmes-800.webp 800w, /assets/img/magentatv-kodi/replay-programmes-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>The day's programmes with the time they were shown.</figcaption></figure>

### Films and series

They are organised as in MagentaTV. If you know what you want, search is faster.

<figure><img src="/assets/img/magentatv-kodi/films-1200.webp" alt="The add-on's film categories" width="1200" height="675" srcset="/assets/img/magentatv-kodi/films-480.webp 480w, /assets/img/magentatv-kodi/films-800.webp 800w, /assets/img/magentatv-kodi/films-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>The categories change along with the service.</figcaption></figure>

## Settings worth knowing

Open **Ρυθμίσεις** in the add-on's main menu. This page follows Kodi's language. Changes apply to the next channel or film you open.

<figure><img src="/assets/img/magentatv-kodi/settings-en-1200.webp" alt="The add-on settings: picture quality, Greek subtitles and Greek sound" width="1200" height="675" srcset="/assets/img/magentatv-kodi/settings-en-480.webp 480w, /assets/img/magentatv-kodi/settings-en-800.webp 800w, /assets/img/magentatv-kodi/settings-en-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>The defaults suit most people.</figcaption></figure>

- **Picture quality:** "Best for this device" gives 1080p, or 720p on a Raspberry Pi with a weak power supply. You can also choose it yourself.
- **Greek subtitles for foreign sound.**
- **Greek sound where there are no subtitles**, as on some children's channels.

## If something goes wrong

| What you see | What to do |
| --- | --- |
| You cannot find the zip inside Kodi | On Android, give Kodi access to files. Otherwise use a USB stick |
| The installation fails | Check that you have Kodi 21 and an internet connection. On Debian, Ubuntu and Raspberry Pi OS, install `kodi-inputstream-adaptive` |
| Menus open but nothing plays | Widevine is missing, see step 6. On Windows, check that you do not have the Microsoft Store version |
| The picture stutters | Choose 720p in the settings |
| «Παίζει ήδη σε όσες συσκευές επιτρέπει η συνδρομή» | Already playing on as many devices as your subscription allows. Stop it on another device |
| «Πρόσκαιρο πρόβλημα στο MagentaTV» | A temporary problem at the service. Try again shortly |
| «Το κανάλι δεν περιλαμβάνεται στο πακέτο σου» | The channel is not part of your subscription |

For anything else, look in `kodi.log` for lines with `[magentagr]`.

### Raspberry Pi: check the power supply

On mine the voltage dropped and the processor stayed at 600 instead of 1800 MHz. Films in 1080p could not keep up, while 720p played normally. Check yours with:

```bash
vcgencmd get_throttled
```

`throttled=0x0` means everything is fine. Anything else means the Pi has seen low voltage or limited its speed since it started. The right power supply for a Raspberry Pi 4 is 5.1 V / 3 A.

## Updating and removing

- **Update:** download the new zip and repeat step 4. Your sign-in and settings stay.
- **Remove:** first choose **Αποσύνδεση** (sign out) inside the add-on. Then, in **Video add-ons**, open the context menu of MagentaTV GR and choose information, then uninstall.

## What happens to my details

The add-on does not ask for or store a password. Your sign-in stays only in your Kodi, in the folder `userdata/addon_data/plugin.video.magentagr`. Do not give that folder to anyone, because it gives access to your subscription. Signing out deletes it.

## Sources

- [Kodi download](https://kodi.tv/download/)
- [InputStream Adaptive: DRM and Widevine](https://github.com/xbmc/inputstream.adaptive/wiki/Integration-DRM)
- [InputStream Helper, which installs Widevine](https://github.com/emilsvennesson/script.module.inputstreamhelper)
