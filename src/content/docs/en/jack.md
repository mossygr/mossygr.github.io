---
title: "Jack"
description: "Notes from the TryHackMe Jack room, with discovery screenshots and the first steps through the lab."
section: lab
date: "2020-10-10T10:00:00+03:00"
permalink: "/en/posts/jack/"
image:
  path: /assets/img/jack/room.webp
  alt: "The Jack room page on TryHackMe"
lab:
  platform: TryHackMe
  kind: room
  topic: Web
  tools: [CMSmap]
  partial: true
---

![The Jack room page on TryHackMe](/assets/img/jack/room.webp)

## Enumeration

```shell
git clone https://github.com/Dionach/CMSmap
python3.8 CMSmap.py 'http://jack.thm'
```

## User enumeration

![The CMSmap output](/assets/img/jack/cmsmap.webp)

We can see that WordPress is running and that there are three users. XML-RPC is also enabled, which means we can try a brute-force attack.
