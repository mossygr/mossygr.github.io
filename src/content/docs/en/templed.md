---
title: "Templed"
description: "Exploring the Hack The Box Templed challenge, with notes and screenshots from the solution."
section: lab
date: "2020-10-06T10:00:00+03:00"
permalink: "/en/posts/templed/"
image:
  path: /assets/img/templed/challenge.webp
  alt: "The Templed challenge page, with the download link"
lab:
  platform: Hack The Box
  kind: challenge
  topic: Crypto
  tools: [Python]
---

![The Templed challenge page, with the download link](/assets/img/templed/challenge.webp)

## Prerequisites

* Kali Linux.
* First, we are given a download link and a password for the ZIP file. After downloading and opening it, we find the following image.

![The challenge message, written in monks' numerals](/assets/img/templed/message.webp)

The image filename gave me a starting point. After some research, I found that it depicts an ancient system of symbols.

## Reversing “Numbers Of Monks”

![Chart of the monks' numerals, from 1 to 9000](/assets/img/templed/monk-numerals.webp)

Using those symbols, we decode the number represented by each one. The following image shows how this works.

![Each symbol of the message with its number](/assets/img/templed/decoding.webp)

## Python to ASCII

Next, a very simple Python script converts the numbers into characters so that we can obtain the flag. Here is the code:

```python
to_ascii = [ 72, 84, 66, 123, 77, 48, 78, 107, 115, 95, 107, 78, 51, 119, 33, 125 ]

for i in to_ascii:
    print(chr(i), end =" ")
```

## The flag

![The Python script turns the numbers into characters](/assets/img/templed/result.webp)

