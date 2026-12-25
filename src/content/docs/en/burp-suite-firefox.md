---
title: "Burp Suite with Firefox"
description: "Setting up Firefox to send its traffic through Burp Suite, with one picture for each step."
section: guide
date: "2021-03-11T10:00:00+03:00"
permalink: "/en/posts/burpsuite-on-firefox/"
tags: [Burp Suite, Firefox]
image:
  path: /assets/img/burp-suite-firefox/1-preferences.webp
  alt: "The Firefox menu, with Preferences marked"
---

Open Firefox and follow the steps in the pictures below.

## 1. Open the settings

Choose “Preferences” from the Firefox menu.

![The Firefox menu, with Preferences marked](/assets/img/burp-suite-firefox/1-preferences.webp)

## 2. Go to Network Settings

Stay on the “General” tab, scroll down to “Network Settings” and click “Settings”.

![The Settings button in the Network Settings section of Firefox](/assets/img/burp-suite-firefox/2-network-settings.webp)

## 3. Enter Burp's proxy

- Select “Manual proxy configuration”.
- In “HTTP Proxy”, enter the address where Burp's proxy listens. The default is `127.0.0.1`.
- In “Port”, enter its port. The default is `8080`.
- Make sure the option that uses the same proxy for FTP and HTTPS is ticked.

![The Manual proxy configuration option with address 127.0.0.1 and port 8080](/assets/img/burp-suite-firefox/3-manual-proxy.webp)

Click “OK” and it is ready to use.
