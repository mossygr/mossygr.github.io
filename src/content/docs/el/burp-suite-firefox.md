---
title: "Burp Suite με Firefox"
description: "Ρυθμίζουμε τον Firefox ώστε να στέλνει την κίνησή του μέσα από το Burp Suite, με μία εικόνα για κάθε βήμα."
section: guide
date: "2021-03-11T10:00:00+03:00"
permalink: "/posts/Burpsuite-on-firefox/"
tags: [Burp Suite, Firefox]
image:
  path: /assets/img/burp-suite-firefox/1-preferences.webp
  alt: "Το μενού του Firefox, με σημειωμένο το Preferences"
---

Ανοίγουμε τον Firefox και ακολουθούμε τα βήματα στις παρακάτω εικόνες.

## 1. Άνοιξε τις ρυθμίσεις

Από το μενού του Firefox επιλέγουμε «Preferences».

![Το μενού του Firefox, με σημειωμένο το Preferences](/assets/img/burp-suite-firefox/1-preferences.webp)

## 2. Πήγαινε στα Network Settings

Μένουμε στην καρτέλα «General», κατεβαίνουμε στην ενότητα «Network Settings» και πατάμε «Settings».

![Το κουμπί Settings στην ενότητα Network Settings του Firefox](/assets/img/burp-suite-firefox/2-network-settings.webp)

## 3. Βάλε τον proxy του Burp

- Επιλέγουμε «Manual proxy configuration».
- Στο πεδίο «HTTP Proxy» γράφουμε τη διεύθυνση όπου ακούει ο proxy του Burp. Από προεπιλογή είναι `127.0.0.1`.
- Στο πεδίο «Port» γράφουμε τη θύρα του. Από προεπιλογή είναι `8080`.
- Βεβαιωνόμαστε ότι είναι τσεκαρισμένη η επιλογή που χρησιμοποιεί τον ίδιο proxy και για FTP και HTTPS.

![Η επιλογή Manual proxy configuration με διεύθυνση 127.0.0.1 και θύρα 8080](/assets/img/burp-suite-firefox/3-manual-proxy.webp)

Πατάμε «OK» και είναι έτοιμο για χρήση!
