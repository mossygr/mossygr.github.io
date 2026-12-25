---
title: "Jack"
description: "Σημειώσεις από το Jack του TryHackMe, με στιγμιότυπα αναγνώρισης και τα βήματα εξερεύνησης του εργαστηρίου."
section: lab
date: "2020-10-10T10:00:00+03:00"
permalink: "/posts/Jack/"
image:
  path: /assets/img/jack/room.webp
  alt: "Η σελίδα του room Jack στο TryHackMe"
lab:
  platform: TryHackMe
  kind: room
  topic: Web
  tools: [CMSmap]
  partial: true
---

![Η σελίδα του room Jack στο TryHackMe](/assets/img/jack/room.webp)

## Enumaration

```shell
git clone https://github.com/Dionach/CMSmap
python3.8 CMSmap.py 'http://jack.thm'
```

## User enumaration

![Η έξοδος του CMSmap](/assets/img/jack/cmsmap.webp)

Βλέπουμε οτι τρέχει wordpress. Υπάρχουν 3 χρήστες και βλέπουμε. Τρέχει XML-RPC που σημαίνει οτι μπορούμε να τρέξουμε ένα Brute Force attack.
