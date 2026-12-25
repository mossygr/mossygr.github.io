---
title: "Weak RSA"
description: "A Hack The Box exercise involving weak RSA: examining the supplied files and following the clues in the challenge."
section: lab
date: "2020-10-10T10:00:00+03:00"
permalink: "/en/posts/weak-rsa/"
image:
  path: /assets/img/weak-rsa/challenge.webp
  alt: "The Weak RSA challenge page on Hack The Box"
lab:
  platform: Hack The Box
  kind: challenge
  topic: Crypto
  tools: [RsaCtfTool]
---

![The Weak RSA challenge page on Hack The Box](/assets/img/weak-rsa/challenge.webp)

## Prerequisites

* Kali Linux.
* First, we are given a download link and a password for the ZIP file. After downloading and opening it, we find the following files.

![The two challenge files and the public key](/assets/img/weak-rsa/files.webp)

## Understanding the challenge

We appear to have a public key and a message. Decrypting the message should give us the flag.

### How does RSA encryption work?

RSA encryption uses very large prime numbers. It relies on a calculation being easy in one direction but extremely difficult in reverse. For example, if you were told that 701,111 is the product of two prime numbers, could you work out which two numbers they are? Even with a calculator or computer, most of us would not know where to begin, let alone find the answer. Turning the calculation around makes it much easier.

### Key generation

RSA keys are generated as follows:

* Choose two prime numbers, p and q.
    * For security, p and q should be selected randomly. They should be similar in size, but differ in length by a few digits to make factoring harder.
* Calculate n = pq.
    * n is used as the modulus for both the public and private keys.

## Decryption

We will use RsaCtfTool to decrypt the message. First, clone the tool:

```shell
git clone https://github.com/Ganapati/RsaCtfTool
```

Put the encrypted flag, the public key, and the tool in the same directory, as shown below.

![The flag.enc and key.pub files next to RsaCtfTool](/assets/img/weak-rsa/tool.webp)

Run:

```shell
./RsaCtfTool/RsaCtfTool.py --publickey key.pub --uncipherfile flag.enc
```

This gives us the flag.

![The RsaCtfTool output, with the flag covered](/assets/img/weak-rsa/result.webp)

