---
title: "Juice Shop: your first lab, step by step"
short: "Juice Shop"
description: "We download a shop that is broken on purpose, run it on our own computer and solve three easy missions with nothing but the browser."
section: lab
date: "2026-12-25T12:00:00+02:00"
tags: [Docker]
image:
  path: /assets/img/juice-shop/start.webp
  alt: "The Juice Shop home page with its welcome message"
lab:
  platform: OWASP Juice Shop
  kind: download
  topic: Web
  tools: [browser, DevTools]
---

Juice Shop is a make-believe online shop that sells juice. The OWASP foundation built it for practice and hid 188 missions in it. Most of them are mistakes that real sites make too.

You do not need to know how to program. A computer and a browser are enough.

## What you will learn {#learn}

- Why a hidden page is not a protected page.
- What shows when a folder is left open on the server.
- Why a grey button stops nobody.

## 1. Download the lab {#download}

Pick one of the two ways.

### With Docker {#docker}

The simplest, if you already have Docker:

```bash
docker pull bkimminich/juice-shop
docker run --rm -p 127.0.0.1:3000:3000 bkimminich/juice-shop
```

`127.0.0.1` means that the shop opens only from your own computer. Leave it in: the application is full of holes and you do not want others to open it.

### Without Docker {#package}

You need Node.js 24. On a Raspberry Pi with a 64-bit system:

```bash
curl -LO https://github.com/juice-shop/juice-shop/releases/download/v20.5.0/juice-shop-20.5.0_node24_linux_arm64.tgz
tar -xzf juice-shop-20.5.0_node24_linux_arm64.tgz
cd juice-shop_20.5.0
npm start
```

For another computer, take the file with `node24` and your system from the [releases page](https://github.com/juice-shop/juice-shop/releases/latest): `win32_x64` for Windows, `darwin_arm64` for a Mac, `linux_x64` for Linux.

It is ready when it says:

```text
info: Server listening on port 3000
```

> **Mind the network.** Without Docker, the other devices on your network can open the shop too. Run it only at home and stop it with `Ctrl+C` as soon as you finish.

This guide was tested the second way, with version 20.5.0 on a Raspberry Pi 4. The Docker commands come from the official instructions.

## 2. Open it {#open}

Type `http://localhost:3000` in your browser. Close the welcome with **Dismiss** and the cookie message with **Me want it!**

![The Juice Shop home page with its welcome message](/assets/img/juice-shop/start.webp "If you see juice, the lab is running.")

## 3. How we work {#method}

Every mission has a goal, a thought to start from, a hint and the solution. The hint and the solution are closed. Give the mission ten minutes before you open them: that is where you learn.

When you solve something, the shop tells you with a green message.

## Mission 1: the hidden page {#score-board}

**Goal.** The shop has a page with all the missions, the Score Board. No menu leads there. Find it.

**Think.** The browser downloads the whole application before it shows you anything. So it already has the addresses it does not show you.

<details>
<summary>Hint</summary>

Look at how the other pages are written, such as `/#/about`. Then press `F12` to open the developer tools and search inside the files of the page.

</details>

<details>
<summary>Solution</summary>

1. Press `F12`. In Firefox, also pick the **Debugger** tab.
2. Press `Ctrl+Shift+F` (`Cmd+Option+F` in Chrome on a Mac) and search for `score-board`.
3. The file `main.js` shows the address `/score-board`.

![A search in the developer tools finds score-board inside main.js](/assets/img/juice-shop/search.webp "Seven lines of main.js mention score-board. The first one also shows the address.")

Type `http://localhost:3000/#/score-board` in your browser.

![The Score Board with the green message that the mission is solved](/assets/img/juice-shop/score-board.webp "The first mission is solved. From here you can see all the others.")

</details>

**Why it happens.** Anyone can read whatever reaches the browser. When only the link is missing, the door is hidden but not locked.

**How to fix it.** The server checks who is asking for each page and each piece of data, not only whether they know the address.

## Mission 2: the forgotten folder {#folder}

**Goal.** Open a confidential document of the company.

**Think.** On the **About Us** page, in the ☰ menu, a link opens the terms of use. Which folder is that file in?

<details>
<summary>Hint</summary>

The address of the terms ends in `/ftp/legal.md`. `legal.md` is the file. What do you see if you delete it and keep only the folder?

</details>

<details>
<summary>Solution</summary>

Open `http://localhost:3000/ftp`. The server shows every file in the folder:

![The list of files in the ftp folder](/assets/img/juice-shop/ftp.webp "The folder opens without asking for a password.")

Open `acquisitions.md`:

![The text of acquisitions.md, which says that the document is confidential](/assets/img/juice-shop/document.webp "The second line says it all: confidential, do not distribute.")

Go back to the shop to see the green message.

</details>

**Why it happens.** The server gives the list of the folder to anyone who asks, and somebody put an internal document in there.

**How to fix it.** Turn off directory listing. Internal files never go into a folder the public can see.

## Mission 3: zero stars {#zero-stars}

**Goal.** Send the shop a review with 0 stars, from the **Customer Feedback** page of the menu. The form only takes 1 to 5.

**Think.** Write a comment and solve the sum in the CAPTCHA, but do not touch the stars. The **Submit** button stays grey. Who keeps it closed: the server, or the page on your screen?

<details>
<summary>Hint</summary>

The page on your screen is a copy, and you can change it. Find the button in the developer tools and look for the word `disabled`.

</details>

<details>
<summary>Solution</summary>

1. Press `F12` and pick the **Elements** tab (**Inspector** in Firefox).
2. Press `Ctrl+F` and search for `button#submitButton`.
3. At the end of the line there is `disabled="true"`. Double-click it, delete it and press `Enter`.

![The Submit button in the developer tools, with disabled at the end](/assets/img/juice-shop/button.webp "disabled=&quot;true&quot; is all that keeps the button closed.")

The mouse may still not work on the button, because the styling of the page blocks it as well. Use the keyboard: click the **Result** field, press `Tab` to reach the button, then `Enter`.

![The green message for the zero stars](/assets/img/juice-shop/zero.webp "The shop says thank you for the zero-star review.")

</details>

**Why it happens.** Only the page knew the rule "from 1 to 5". The server received `"rating":0` and saved it without a question.

**How to fix it.** The server checks every value it is sent once more. The check in the page is there for comfort, not for security.

## What to keep {#keep}

All three missions say the same thing: **whatever is in the browser belongs to the visitor.** They can read it and they can change it. The rules that matter live on the server.

## Next {#next}

See the same three findings written as a [report](/en/posts/juice-shop-report/): what I was thinking at each step and why I took each tool.

On the Score Board, set the difficulty filter to one star. You have 24 more easy missions. If you get stuck, there is the [official guide](https://pwning.owasp-juice.shop/).

To close the lab, press `Ctrl+C` in the terminal. If you downloaded it without Docker, delete the folder `juice-shop_20.5.0` afterwards.
