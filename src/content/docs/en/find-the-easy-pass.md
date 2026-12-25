---
title: "Find The Easy Pass"
description: "Finding the password in the Find The Easy Pass challenge: examining the program and stepping through it in a debugger."
section: lab
date: "2020-10-05T10:00:00+03:00"
permalink: "/en/posts/find-the-easy-pass/"
image:
  path: /assets/img/find-the-easy-pass/ollydbg.webp
  alt: "The OllyDbg menu for finding text strings"
lab:
  platform: Hack The Box
  kind: challenge
  topic: Reversing
  tools: [OllyDbg]
---

### Prerequisites

`For Kali`
* Wine.
* OllyDbg.

`For Windows`
* OllyDbg.

### Reversing

I will use Kali. First, run OllyDbg through Wine.

```shell
wine OLLYDBG.EXE
```

Next, open the executable with `File -> Open > EasyPass.exe`.

![The OllyDbg menu for finding text strings](/assets/img/find-the-easy-pass/ollydbg.webp)

As the screenshot shows, search for the text `password` to find our way around the code.

![The text strings found inside the program](/assets/img/find-the-easy-pass/strings.webp)

Double-clicking `Good Job Congratulations!` takes us to the view below.

![The assembly code around the success message](/assets/img/find-the-easy-pass/assembly.webp)

We can see a call to the `EasyPass` function, followed by a `JNZ` instruction, meaning `Jump if not zero`. It compares the string we supply with the correct string. If it matches, we get the “Good Job. Congratulation.” message.

A useful next step is to set a breakpoint at the `CALL` instruction and run the program up to that point, so we can see which string our input is compared with.

![The OllyDbg Breakpoint menu](/assets/img/find-the-easy-pass/breakpoint.webp)

When the program runs, it asks us to enter a password and press Check. Enter `test_pass` and click Check. On the left, we can see our input being compared with the string required to satisfy the condition. That comparison string is the `flag`.

![The program running beside the OllyDbg registers](/assets/img/find-the-easy-pass/registers.webp)

