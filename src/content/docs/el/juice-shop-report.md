---
title: "Juice Shop: pentest report με απόδειξη σε κάθε βήμα"
short: "Juice Shop: report"
description: "Black-box έλεγχος στο OWASP Juice Shop. Σε κάθε βήμα: υπόθεση, command, screenshot και το συμπέρασμα που οδηγεί στο επόμενο."
section: lab
date: "2026-12-25T18:00:00+02:00"
tags: [Μεθοδολογία]
image:
  path: /assets/img/juice-shop-report/listing.webp
  alt: "Το directory listing στο /ftp/, το πιο σοβαρό εύρημα"
lab:
  platform: OWASP Juice Shop
  kind: download
  topic: Web
  tools: [curl, grep, DevTools]
---

| | |
|---|---|
| **Target** | OWASP Juice Shop 20.5.0, local instance σε Raspberry Pi |
| **Scope** | `localhost:3000` |
| **Approach** | Black-box, unauthenticated, χωρίς automated scanning |
| **Standards** | OWASP WSTG 4.2, CVSS 3.1 |
| **Findings** | 1 High, 1 Medium, 1 Informational |

**Executive summary.** Ένας unauthenticated χρήστης διαβάζει confidential έγγραφα της εταιρείας, γιατί το `/ftp/` έχει ανοιχτό directory listing. Το feedback API αποθηκεύει rating εκτός εύρους, γιατί το validation γίνεται μόνο client-side.

> **Spoilers.** Το report περιέχει τις λύσεις. Για να το παίξεις πρώτα μόνος σου, ξεκίνα από τον [πρώτο οδηγό](/posts/juice-shop/).

Κάθε βήμα γράφεται όπως έγινε: `[?]` η υπόθεση, `[+]` τι επιβεβαίωσε το evidence, `[-]` τι δεν δούλεψε.

## Recon {#recon}

Ανοίγω την εφαρμογή σαν απλός χρήστης, για να δω πώς συμπεριφέρεται πριν στείλω οποιοδήποτε δικό μου request.

![Η αρχική σελίδα του Juice Shop, με σημειωμένα το URL και το προϊόν Apple Juice](/assets/img/juice-shop-report/start.webp "Απόδειξη 1. Το URL έχει fragment, και το πρώτο προϊόν είναι το Apple Juice.")

[+] Το URL είναι `/#/`. Ό,τι ακολουθεί το `#` είναι fragment και δεν φεύγει ποτέ με το HTTP request. Άρα το routing δεν το κάνει ο server.

[?] Μοιάζει με **single-page application** με client-side rendering. Αν ισχύει, το raw HTML δεν θα περιέχει κανένα προϊόν. Το ελέγχω με `curl`, που μου δίνει το response πριν τρέξει JavaScript.

```bash
curl -s localhost:3000 | grep -c 'Apple Juice'
curl -s localhost:3000 | grep -o '<script src="[^"]*"'
```

![Το grep βρίσκει το Apple Juice μηδέν φορές και μετά δείχνει τρία script](/assets/img/juice-shop-report/html.webp "Απόδειξη 2. Μηδέν matches για το προϊόν, τρία scripts.")

[+] Το προϊόν που βλέπω στον browser δεν υπάρχει στο response. Επιβεβαιώθηκε SPA: το UI χτίζεται client-side, και το βασικό bundle είναι το `main.js`. Εκεί κοιτάω πρώτα.

## JS-01: Hidden route μέσα στο bundle {#js-01}

Το Juice Shop έχει ένα Score Board με όλα τα challenges. Στο navigation δεν υπάρχει:

![Το μενού της εφαρμογής, χωρίς καμία επιλογή για το Score Board](/assets/img/juice-shop-report/menu.webp "Απόδειξη 3. Κανένα link για Score Board. Από εδώ παίρνω και το version, 20.5.0.")

[?] Σε SPA τα routes είναι δηλωμένα στον client-side router, άρα το path θα είναι hardcoded στο `main.js`, είτε υπάρχει link είτε όχι. Content discovery με `ffuf` ή `gobuster` εδώ δεν έχει νόημα: το fragment δεν φτάνει στον server.

Κάνω static analysis στο bundle. Ξεκινάω από ένα route που ξέρω ότι υπάρχει, το `about`, για να δω με τι syntax δηλώνεται, και μετά ψάχνω το άγνωστο με το ίδιο pattern.

```bash
curl -s localhost:3000/main.js -o main.js
grep -o 'path:.about.' main.js
grep -o 'path:.score[^,]*' main.js
```

![Το grep βρίσκει πρώτα το route about και μετά το score-board](/assets/img/juice-shop-report/routes.webp "Απόδειξη 4. Το γνωστό route δίνει το pattern, και το pattern δίνει το score-board.")

[+] Το route είναι το `score-board`. Το ζητάω απευθείας, στο `/#/score-board`.

![Το Score Board ανοιχτό, με το μήνυμα ότι λύθηκε το challenge](/assets/img/juice-shop-report/score-board.webp "Απόδειξη 5. Το route φορτώνει χωρίς authentication.")

[+] Forced browsing σε route χωρίς link. Εκθέτει functionality, όχι δεδομένα χρηστών, οπότε το severity μένει Informational.

| JS-01 | Informational, CVSS 0.0 |
|---|---|
| **Classification** | <span class="id">WSTG-INFO-05</span>, <span class="id">CWE-425</span> |
| **Evidence** | [3](#evidence-3), [4](#evidence-4), [5](#evidence-5) |
| **Impact** | Κανένα άμεσο. Σε admin route χωρίς server-side authorization θα ήταν High |
| **Remediation** | Authorization στο API για ό,τι δεν είναι public. Το να λείπει το link δεν είναι access control |
| **Retest** | Χωρίς session, το API γυρνάει `401` ή `403` για τα non-public δεδομένα |

## JS-02: Directory listing με confidential έγγραφα {#js-02}

Από το ίδιο μενού ανοίγω το About Us και κάνω hover στο link για τα terms of use.

![Η σελίδα About Us, με το link για τους όρους χρήσης και τη διεύθυνσή του στο status bar](/assets/img/juice-shop-report/about.webp "Απόδειξη 6. Το status bar δείχνει το πραγματικό path του link.")

[+] Το link πάει στο `/ftp/legal.md`. Δεν έχει `#`, άρα δεν είναι route του SPA. Είναι static αρχείο που το σερβίρει ο server.

[?] Αν ο server σερβίρει όλο το directory, το `/ftp/` μπορεί να έχει ανοιχτό directory listing. Στέλνω request στο parent directory και, για baseline, άλλο ένα σε path που σίγουρα δεν υπάρχει.

```bash
curl -sI localhost:3000/ftp/ | head -n 1
curl -sI localhost:3000/nothing-here | head -n 1
curl -s localhost:3000/nothing-here | grep -o '<title>.*</title>'
```

![Και τα δύο request γυρνάνε 200 OK, και το path που δεν υπάρχει έχει τον τίτλο του καταστήματος](/assets/img/juice-shop-report/baseline.webp "Απόδειξη 7. Ίδιο status code και για το path που δεν υπάρχει.")

[-] Και τα δύο γυρνάνε `200 OK`. Το `title` δείχνει γιατί: για κάθε άγνωστο path ο server κάνει fallback στο `index.html` του SPA. Το status code εδώ δεν αποδεικνύει τίποτα, και ένας scanner που κοιτάει μόνο αυτό θα έβγαζε false positives. Πρέπει να δω το response body.

![Το directory listing του /ftp/ με όλα τα αρχεία](/assets/img/juice-shop-report/listing.webp "Απόδειξη 8. Το body είναι directory listing, όχι το index.html.")

[+] Directory listing χωρίς authentication. Δίπλα στο `legal.md` υπάρχουν backups και εσωτερικά έγγραφα.

[?] Μόνο του το listing είναι information disclosure. Το severity το κρίνει το περιεχόμενο, και το `acquisitions.md` ακούγεται business-sensitive. Για το PoC αρκεί ένα αρχείο.

```bash
curl -s localhost:3000/ftp/acquisitions.md | head -n 5
```

![Οι πρώτες γραμμές του acquisitions.md, με τη σημείωση ότι είναι confidential](/assets/img/juice-shop-report/document.webp "Απόδειξη 9. Confidential έγγραφο σε unauthenticated request.")

[+] «This document is confidential! Do not distribute!» Το impact αποδείχθηκε και σταματάω εδώ. Σε πραγματικό engagement καταγράφω τα υπόλοιπα filenames στο report, δεν κατεβάζω τα αρχεία.

| JS-02 | High, CVSS 7.5 |
|---|---|
| **Classification** | <span class="id">WSTG-CONF-04</span>, <span class="id">CWE-548</span> |
| **Vector** | <code>AV:N/AC:L/PR:N/UI:N/<wbr>S:U/C:H/I:N/A:N</code> |
| **Evidence** | [6](#evidence-6), [7](#evidence-7), [8](#evidence-8), [9](#evidence-9) |
| **Impact** | Διαρροή σχεδίων εξαγοράς σε οποιονδήποτε έχει network access στην εφαρμογή |
| **Remediation** | Τα εσωτερικά αρχεία βγαίνουν από το web root και κλείνει το directory listing |
| **Retest** | Το listing και το direct request στο `acquisitions.md` απορρίπτονται. Regression: το `legal.md` ανοίγει ακόμα |

## JS-03: Client-side validation bypass {#js-03}

Η φόρμα Customer Feedback δέχεται rating από 1 έως 5. Συμπληρώνω comment και CAPTCHA, αφήνω κενό το rating και κάνω inspect το Submit.

![Η φόρμα με γκρίζο Submit και, στα DevTools, το attribute disabled](/assets/img/juice-shop-report/disabled.webp "Απόδειξη 10. Πάνω το ανενεργό button, κάτω το attribute που το κλειδώνει.")

[+] Το button έχει `disabled="true"` στο DOM. Είναι client-side control, και το DOM το ελέγχει ο χρήστης.

[?] Αν το API δεν επαναλαμβάνει το validation, θα δεχτεί rating εκτός εύρους. Με [Burp Suite](/posts/Burpsuite-on-firefox/) θα έκανα intercept το request, θα το έστελνα στο Repeater και θα έκανα tampering στο `rating`. Για ένα μόνο test case δεν στήνω proxy: αφαιρώ το attribute από τα DevTools και κάνω submit από το ίδιο το UI.

![Το attribute λείπει, το button έχει ανάψει, και στα Styles φαίνεται το pointer-events none](/assets/img/juice-shop-report/pointer-events.webp "Απόδειξη 11. Το attribute έφυγε, το CSS rule έμεινε.")

[-] Το click δεν στέλνει request. Το class `mat-mdc-button-disabled` είναι ακόμα εκεί και δίνει `pointer-events: none`, που κόβει τα mouse events.

[?] Το `pointer-events` δεν επηρεάζει το keyboard. Ανοίγω το Network, πηγαίνω στο Submit με `Tab` και πατάω `Enter`.

![Το μήνυμα Thank you for your feedback και, στο Network, το request Feedbacks με status 201](/assets/img/juice-shop-report/sent.webp "Απόδειξη 12. Το request έφυγε και το API απάντησε 201.")

[+] Το API απάντησε `201 Created`. Το validation υπήρχε μόνο στο UI.

[?] Το `201` λέει ότι δημιουργήθηκε record, όχι με ποια τιμή. Κάνω verify διαβάζοντας το record από το ίδιο endpoint, το `/api/Feedbacks`.

```bash
curl -s localhost:3000/api/Feedbacks | grep -o 'No stars[^}]*'
```

![Το record που αποθηκεύτηκε, με rating 0](/assets/img/juice-shop-report/stored.webp "Απόδειξη 13. Το record αποθηκεύτηκε με rating 0.")

[+] `"rating":0`, persisted. Το API δέχεται και αποθηκεύει τιμή που το UI απαγορεύει.

| JS-03 | Medium, CVSS 5.3 |
|---|---|
| **Classification** | <span class="id">WSTG-BUSL-01</span>, <span class="id">CWE-602</span> |
| **Vector** | <code>AV:N/AC:L/PR:N/UI:N/<wbr>S:U/C:N/I:L/A:N</code> |
| **Evidence** | [10](#evidence-10), [11](#evidence-11), [12](#evidence-12), [13](#evidence-13) |
| **Impact** | Αλλοίωση του μέσου rating. Το ίδιο pattern σε `price` ή `quantity` θα ήταν financial impact |
| **Remediation** | Server-side validation: integer από 1 έως 5, αλλιώς `400 Bad Request` |
| **Retest** | Boundary values: 0, 6 και null απορρίπτονται, 1 και 5 περνάνε |

## Remediation plan {#findings}

| ID | Finding | Severity | Priority |
|---|---|---|---|
| <span class="id">[JS-02](#js-02)</span> | Directory listing με confidential έγγραφα | High (7.5) | Άμεσα |
| <span class="id">[JS-03](#js-03)</span> | Client-side validation bypass | Medium (5.3) | Επόμενο release |
| <span class="id">[JS-01](#js-01)</span> | Hidden route στο bundle | Informational | Backlog |

## Root cause {#conclusion}

Και τα τρία findings έχουν κοινό root cause: controls που υπάρχουν μόνο στο UI. Το link που λείπει στο JS-01 και το path που δεν δημοσιεύτηκε στο JS-02 είναι security by obscurity. Το `disabled` στο JS-03 είναι validation στη λάθος πλευρά του trust boundary. Ό,τι έχει σημασία πρέπει να το επιβάλλει ο server.

**Limitations.** Τρία test cases, ένα version, unauthenticated. Authentication, session management και injection δεν ελέγχθηκαν.

**Από την άλλη πλευρά.** Τι άφησαν αυτά τα βήματα στο access log και τι όχι: [log analysis](/posts/juice-shop-logs/).

**References.** [OWASP Web Security Testing Guide 4.2](https://owasp.org/www-project-web-security-testing-guide/v42/), [CVSS 3.1 Specification](https://www.first.org/cvss/v3.1/specification-document).
