---
title: "Juice Shop: a pentest report with evidence at every step"
short: "Juice Shop: report"
description: "A black-box test of OWASP Juice Shop. Every step has a hypothesis, a command, a screenshot and the conclusion that leads to the next one."
section: lab
date: "2026-12-25T18:00:00+02:00"
tags: [Methodology]
image:
  path: /assets/img/juice-shop-report/listing.webp
  alt: "The directory listing at /ftp/, the most serious finding"
lab:
  platform: OWASP Juice Shop
  kind: download
  topic: Web
  tools: [curl, grep, DevTools]
---

| | |
|---|---|
| **Target** | OWASP Juice Shop 20.5.0, local instance on a Raspberry Pi |
| **Scope** | `localhost:3000` |
| **Approach** | Black-box, unauthenticated, no automated scanning |
| **Standards** | OWASP WSTG 4.2, CVSS 3.1 |
| **Findings** | 1 High, 1 Medium, 1 Informational |

**Executive summary.** An unauthenticated user can read confidential company documents, because `/ftp/` has directory listing enabled. The feedback API stores an out-of-range rating, because validation happens only on the client side.

> **Spoilers.** This report contains the solutions. To play it yourself first, start with the [first guide](/en/posts/juice-shop/).

Every step is written the way it happened: `[?]` the hypothesis, `[+]` what the evidence confirmed, `[-]` what did not work.

## Recon {#recon}

I open the application as an ordinary user, to see how it behaves before I send any request of my own.

![The Juice Shop home page, with the URL and the Apple Juice product marked](/assets/img/juice-shop-report/start.webp "Evidence 1. The URL has a fragment, and the first product is Apple Juice.")

[+] The URL is `/#/`. Whatever follows the `#` is a fragment and never leaves with the HTTP request, so the server is not doing the routing.

[?] This looks like a **single-page application** with client-side rendering. If so, the raw HTML will not contain a single product. I check with `curl`, which gives me the response before any JavaScript runs.

```bash
curl -s localhost:3000 | grep -c 'Apple Juice'
curl -s localhost:3000 | grep -o '<script src="[^"]*"'
```

![grep finds Apple Juice zero times and then lists three scripts](/assets/img/juice-shop-report/html.webp "Evidence 2. Zero matches for the product, three scripts.")

[+] The product I see in the browser is not in the response. SPA confirmed: the UI is built client-side, and the main bundle is `main.js`. That is where I look first.

## JS-01: Hidden route in the bundle {#js-01}

Juice Shop has a Score Board with all its challenges. The navigation does not show it:

![The application menu, without any entry for the Score Board](/assets/img/juice-shop-report/menu.webp "Evidence 3. No link to a Score Board. The menu also gives me the version, 20.5.0.")

[?] In an SPA the routes are declared in the client-side router, so the path must be hardcoded in `main.js` whether a link exists or not. Content discovery with `ffuf` or `gobuster` is pointless here: the fragment never reaches the server.

I do static analysis on the bundle. I start with a route I know exists, `about`, to see the syntax it is declared with, and then search for the unknown one with the same pattern.

```bash
curl -s localhost:3000/main.js -o main.js
grep -o 'path:.about.' main.js
grep -o 'path:.score[^,]*' main.js
```

![grep finds the about route first and then score-board](/assets/img/juice-shop-report/routes.webp "Evidence 4. The known route gives the pattern, and the pattern gives score-board.")

[+] The route is `score-board`. I request it directly, at `/#/score-board`.

![The Score Board, open, with the message that the challenge is solved](/assets/img/juice-shop-report/score-board.webp "Evidence 5. The route loads without authentication.")

[+] Forced browsing to an unlinked route. It exposes functionality, not user data, so the severity stays Informational.

| JS-01 | Informational, CVSS 0.0 |
|---|---|
| **Classification** | <span class="id">WSTG-INFO-05</span>, <span class="id">CWE-425</span> |
| **Evidence** | [3](#evidence-3), [4](#evidence-4), [5](#evidence-5) |
| **Impact** | None directly. On an admin route without server-side authorization it would be High |
| **Remediation** | Authorization in the API for anything that is not public. A missing link is not access control |
| **Retest** | Without a session, the API returns `401` or `403` for non-public data |

## JS-02: Directory listing with confidential documents {#js-02}

From the same menu I open About Us and hover over the link to the terms of use.

![The About Us page, with the terms of use link and its address in the status bar](/assets/img/juice-shop-report/about.webp "Evidence 6. The status bar shows the real path of the link.")

[+] The link goes to `/ftp/legal.md`. There is no `#`, so this is not a route of the SPA. It is a static file served by the server.

[?] If the server serves the whole directory, `/ftp/` may have directory listing enabled. I request the parent directory and, as a baseline, a path that certainly does not exist.

```bash
curl -sI localhost:3000/ftp/ | head -n 1
curl -sI localhost:3000/nothing-here | head -n 1
curl -s localhost:3000/nothing-here | grep -o '<title>.*</title>'
```

![Both requests return 200 OK, and the missing path has the title of the shop](/assets/img/juice-shop-report/baseline.webp "Evidence 7. Same status code for a path that does not exist.")

[-] Both return `200 OK`. The `title` shows why: for any unknown path the server falls back to the SPA’s `index.html`. A status code proves nothing here, and a scanner that looks only at that would report false positives. I need the response body.

![The directory listing of /ftp/ with all its files](/assets/img/juice-shop-report/listing.webp "Evidence 8. The body is a directory listing, not index.html.")

[+] Directory listing without authentication. Next to `legal.md` there are backups and internal documents.

[?] On its own, the listing is information disclosure. The content decides the severity, and `acquisitions.md` sounds business-sensitive. One file is enough for a PoC.

```bash
curl -s localhost:3000/ftp/acquisitions.md | head -n 5
```

![The first lines of acquisitions.md, with the note that it is confidential](/assets/img/juice-shop-report/document.webp "Evidence 9. A confidential document in an unauthenticated request.")

[+] “This document is confidential! Do not distribute!” The impact is proven and I stop here. In a real engagement I list the remaining filenames in the report, I do not download the files.

| JS-02 | High, CVSS 7.5 |
|---|---|
| **Classification** | <span class="id">WSTG-CONF-04</span>, <span class="id">CWE-548</span> |
| **Vector** | <code>AV:N/AC:L/PR:N/UI:N/<wbr>S:U/C:H/I:N/A:N</code> |
| **Evidence** | [6](#evidence-6), [7](#evidence-7), [8](#evidence-8), [9](#evidence-9) |
| **Impact** | Acquisition plans leak to anyone with network access to the application |
| **Remediation** | Move internal files out of the web root and disable directory listing |
| **Retest** | The listing and a direct request for `acquisitions.md` are refused. Regression: `legal.md` still opens |

## JS-03: Client-side validation bypass {#js-03}

The Customer Feedback form accepts a rating from 1 to 5. I fill in the comment and the CAPTCHA, leave the rating empty and inspect Submit.

![The form with a grey Submit and, in DevTools, the disabled attribute](/assets/img/juice-shop-report/disabled.webp "Evidence 10. The inactive button above, the attribute that locks it below.")

[+] The button has `disabled="true"` in the DOM. That is a client-side control, and the user controls the DOM.

[?] If the API does not repeat the validation, it will accept an out-of-range rating. With [Burp Suite](/en/posts/burpsuite-on-firefox/) I would intercept the request, send it to Repeater and tamper with `rating`. For a single test case I do not set up a proxy: I remove the attribute in DevTools and submit from the UI itself.

![The attribute is gone, the button is lit, and Styles shows pointer-events none](/assets/img/juice-shop-report/pointer-events.webp "Evidence 11. The attribute is gone, the CSS rule stayed.")

[-] The click sends no request. The class `mat-mdc-button-disabled` is still there and sets `pointer-events: none`, which blocks mouse events.

[?] `pointer-events` does not affect the keyboard. I open Network, move to Submit with `Tab` and press `Enter`.

![The message Thank you for your feedback and, in Network, the Feedbacks request with status 201](/assets/img/juice-shop-report/sent.webp "Evidence 12. The request went out and the API answered 201.")

[+] The API answered `201 Created`. The validation existed only in the UI.

[?] `201` says that a record was created, not with which value. I verify by reading the record back from the same endpoint, `/api/Feedbacks`.

```bash
curl -s localhost:3000/api/Feedbacks | grep -o 'No stars[^}]*'
```

![The stored record, with rating 0](/assets/img/juice-shop-report/stored.webp "Evidence 13. The record was stored with rating 0.")

[+] `"rating":0`, persisted. The API accepts and stores a value that the UI forbids.

| JS-03 | Medium, CVSS 5.3 |
|---|---|
| **Classification** | <span class="id">WSTG-BUSL-01</span>, <span class="id">CWE-602</span> |
| **Vector** | <code>AV:N/AC:L/PR:N/UI:N/<wbr>S:U/C:N/I:L/A:N</code> |
| **Evidence** | [10](#evidence-10), [11](#evidence-11), [12](#evidence-12), [13](#evidence-13) |
| **Impact** | The average rating can be manipulated. The same pattern in `price` or `quantity` would be financial impact |
| **Remediation** | Server-side validation: an integer from 1 to 5, otherwise `400 Bad Request` |
| **Retest** | Boundary values: 0, 6 and null are rejected, 1 and 5 pass |

## Remediation plan {#findings}

| ID | Finding | Severity | Priority |
|---|---|---|---|
| <span class="id">[JS-02](#js-02)</span> | Directory listing with confidential documents | High (7.5) | Immediately |
| <span class="id">[JS-03](#js-03)</span> | Client-side validation bypass | Medium (5.3) | Next release |
| <span class="id">[JS-01](#js-01)</span> | Hidden route in the bundle | Informational | Backlog |

## Root cause {#conclusion}

All three findings share one root cause: controls that exist only in the UI. The missing link in JS-01 and the unpublished path in JS-02 are security by obscurity. The `disabled` attribute in JS-03 is validation on the wrong side of the trust boundary. Anything that matters has to be enforced by the server.

**Limitations.** Three test cases, one version, unauthenticated. Authentication, session management and injection were not tested.

**From the other side.** What these steps left in the access log, and what they did not: [log analysis](/en/posts/juice-shop-logs/).

**References.** [OWASP Web Security Testing Guide 4.2](https://owasp.org/www-project-web-security-testing-guide/v42/), [CVSS 3.1 Specification](https://www.first.org/cvss/v3.1/specification-document).
