---
title: "Juice Shop: the report, from recon to the fix"
short: "Juice Shop: report"
description: "A write-up of three Juice Shop findings: what I noticed, what I suspected, which tool I took and why, what did not work and how to fix it."
section: lab
date: "2026-12-25T18:00:00+02:00"
tags: [Methodology]
image:
  path: /assets/img/juice-shop/ftp.webp
  alt: "The list of files in the ftp folder, the most serious finding"
lab:
  platform: OWASP Juice Shop
  kind: download
  topic: Web
  tools: [DevTools, WSTG, CVSS]
---

| | |
|---|---|
| **Target** | OWASP Juice Shop 20.5.0, local copy on a Raspberry Pi |
| **Scope** | Only `localhost:3000` |
| **Type** | Black-box, without an account and without automated scanning |
| **Methodology** | Recon → Mapping → Discovery → Exploitation → Reporting |
| **Findings** | 1 High, 1 Medium, 1 Informational |

The most serious one: anyone can read internal company documents without logging in. The shop also stores reviews with a rating it should never accept.

> **Contains the solutions.** If you want to find them yourself, start with the [first guide](/en/posts/juice-shop/). It also has every step, one by one.

## Recon {#recon}

I open the shop as a customer and touch nothing. First I want to understand what is in front of me.

![The Juice Shop home page with its welcome message](/assets/img/juice-shop/start.webp "The target, as a visitor sees it.")

The addresses look like `/#/about` and the elements of the page say `_ngcontent`. This is Angular, so a **single-page application**: the browser downloads the whole application once and then changes screens by itself.

That also decides the first tool. The code is already in my browser, so **DevTools** are enough and I do not send a single extra request. Nmap would show me open ports, but the scope is one port that I already know.

## Mapping {#mapping}

I write down the **attack surface**: the places where the application gives me something or accepts something from me. Next to each one, what I suspect.

| Place | What I see | Hypothesis |
|---|---|---|
| `main.js` | The whole application in one file | It also holds pages that no menu shows |
| <code>/ftp/<wbr>legal.md</code> | The terms of use, linked from About Us | The server shows the rest of the folder too |
| Customer Feedback | Submit stays grey without stars | Only the page knows the rule |

I take them from the quietest to the most intrusive. The first sends nothing to the server, the second only reads, the third writes to its database.

## JS-01: a page nobody links to {#js-01}

The shop has a table with all its missions, the Score Board, but no menu leads there.

The usual move here is **content discovery** with a list of names. I skip it, because in this application it would not find the page: whatever comes after the `#` stays in the browser and never reaches the server. I search for the name inside `main.js`.

![The search finds score-board inside main.js](/assets/img/juice-shop/search.webp "Seven lines. The first one also has the address.")

The address is there and the page opens. The hypothesis holds, but I do not inflate it: I found an address, not anybody’s data.

| JS-01 | Informational, CVSS 0.0 |
|---|---|
| **Category** | <span class="id">WSTG-INFO-05</span>, <span class="id">CWE-425</span> |
| **Impact** | None directly. If the page held admin data, it would rise a lot |
| **Fix** | The server checks permissions for everything that is not public |
| **Retest** | Without permission the data does not arrive, even with a known address |

## JS-02: the folder that was left open {#js-02}

The terms of use open from `/ftp/legal.md`. A public text inside a folder called `ftp` is odd, so I want to see whether the server shows the rest as well.

The **browser** is enough, because it is a single request. I would use a scanner if I had no lead at all and the scope allowed it.

![The list of files in the ftp folder](/assets/img/juice-shop/ftp.webp "The list opens without logging in.")

I have a **directory listing**. On its own that would be a moderate finding. How serious it is depends on what is inside, and `acquisitions.md` does not sound like something written for customers.

![acquisitions.md says that the document is confidential](/assets/img/juice-shop/document.webp "Acquisition plans, marked “confidential”.")

I stop here. One document is enough for a **proof of concept**. In a real test I list the other visible files in the report, but I do not read them.

| JS-02 | High, CVSS 7.5 |
|---|---|
| **Category** | <span class="id">WSTG-CONF-04</span>, <span class="id">CWE-548</span> |
| **Vector** | <code>AV:N/AC:L/PR:N/UI:N/<wbr>S:U/C:H/I:N/A:N</code> |
| **Impact** | Business plans leak to anyone who types the address |
| **Fix** | Internal files move out of the public folder and the listing is turned off |
| **Retest** | Neither the list nor the document opens, even with its full address. The terms of use still do |

## JS-03: zero stars {#js-03}

The form accepts a rating from 1 to 5 and keeps **Submit** closed until I choose one. The rule certainly exists in the page. I want to know whether it also exists on the server.

The classic tool for this is [Burp Suite](/en/posts/burpsuite-on-firefox/), which changes the request on its way. For one value in one field I stay with **DevTools**, which are already open. I would take Burp to try many values or every form.

![The Submit button in the browser tools, with disabled at the end](/assets/img/juice-shop/button.webp "disabled=&quot;true&quot; exists only in my own copy of the page.")

**What did not work.** I deleted `disabled` and the button stayed dead to the mouse. The look of the page blocks it as well, with CSS. But CSS does not stop the keyboard, so I reached the button with `Tab` and pressed `Enter`.

![The shop confirms the review with zero stars](/assets/img/juice-shop/zero.webp "The invalid value was accepted.")

A message on the screen is not enough proof for me. The Network tab shows that `"rating":0` was sent and that the server answered `201 Created`. It stored the value, so it does not check.

| JS-03 | Medium, CVSS 5.3 |
|---|---|
| **Category** | <span class="id">WSTG-BUSL-01</span>, <span class="id">CWE-602</span> |
| **Vector** | <code>AV:N/AC:L/PR:N/UI:N/<wbr>S:U/C:N/I:L/A:N</code> |
| **Impact** | The shop’s rating is distorted. The same mistake in a price or a quantity would cost money |
| **Fix** | The server accepts only a whole number from 1 to 5 and otherwise answers `400` |
| **Retest** | 0, 6 and an empty value are rejected. 1 and 5 pass |

## What to fix first {#findings}

In the report the findings go in order of severity, not in the order I found them.

| ID | Finding | Severity | When |
|---|---|---|---|
| <span class="id">JS-02</span> | Confidential documents in an open folder | High (7.5) | Immediately |
| <span class="id">JS-03</span> | The rating is checked only in the page | Medium (5.3) | In the next release |
| <span class="id">JS-01</span> | A hidden address inside the code | Informational | With the next change |

## Conclusion {#conclusion}

The three findings share one **root cause**: the server trusts that visitors will see only what the page shows them and send only what it allows. If only each single spot is fixed, the same mistake will come back somewhere else.

**Limitations.** I looked at three places, in one version, without an account. What is not mentioned here is not necessarily safe.

The WSTG identifiers come from the [OWASP Web Security Testing Guide](https://owasp.org/www-project-web-security-testing-guide/v42/) and the scores from [CVSS 3.1](https://www.first.org/cvss/v3.1/specification-document).
