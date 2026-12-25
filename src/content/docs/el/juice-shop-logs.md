---
title: "Juice Shop, blue team: τι άφησε το pentest στα logs"
short: "Juice Shop: logs"
description: "Log analysis στο access log του Juice Shop μετά το pentest: τι φαίνεται, τι λείπει, γιατί λείπει και πώς κλείνει το blind spot."
section: lab
date: "2026-12-25T19:00:00+02:00"
tags: [Web]
image:
  path: /assets/img/juice-shop-logs/order.webp
  alt: "Το /ftp δηλώνεται στη γραμμή 307 και ο logger στη 372"
lab:
  platform: OWASP Juice Shop
  kind: download
  topic: Blue team
  tools: [grep, awk, access.log]
---

| | |
|---|---|
| **Source** | `access.log` του Juice Shop 20.5.0, Combined Log Format |
| **Activity** | Τα βήματα του [pentest report](/posts/juice-shop-report/), σε καθαρό instance |
| **Question** | Ποια από τα τρία findings αποδεικνύονται μόνο από το log; |
| **Findings** | 1 blind spot στο logging |

**Executive summary.** Το σοβαρότερο finding του pentest, η πρόσβαση στο `/ftp/`, δεν καταγράφεται. Αιτία είναι η σειρά των middleware στο Express: το `/ftp` απαντάει πριν τρέξει ο logger. Μετά τη διόρθωση, το ίδιο request καταγράφεται και δίνει alert.

> **Τι χρειάζεσαι.** Το lab από τον [πρώτο οδηγό](/posts/juice-shop/), εγκατεστημένο χωρίς Docker, για να έχεις πρόσβαση στα αρχεία του. Κάνε πρώτα τα βήματα του report, ώστε το log να έχει activity. Οι εντολές τρέχουν στον φάκελο που περιέχει το `juice-shop_20.5.0`.

Τα σημάδια είναι ίδια με του report: `[?]` η υπόθεση, `[+]` τι επιβεβαίωσε το evidence, `[-]` τι δεν βγήκε.

## Acquisition {#acquisition}

Στο report ήμουν ο attacker. Εδώ είμαι ο analyst και έχω στα χέρια μου μόνο ένα log. Δουλεύω σε copy και κρατάω το hash του, για να μπορώ να αποδείξω ότι δεν άλλαξε στην πορεία.

```bash
cp juice-shop_20.5.0/logs/access.log.* access.log
sha256sum access.log
wc -l access.log
tail -n 1 access.log
```

![Το hash του αρχείου, οι 40 εγγραφές και η τελευταία από αυτές](/assets/img/juice-shop-logs/acquisition.webp "Απόδειξη 1. Το hash, το πλήθος και μία εγγραφή για το format.")

[+] 40 εγγραφές σε Combined Log Format: IP, timestamp, request, status, bytes, Referer, User-Agent. Οι ώρες είναι σε UTC. Οι δικοί σου αριθμοί θα διαφέρουν. Αν το lab έτρεξε πάνω από μία μέρα, γράψε την ημερομηνία στη θέση του `*`.

## Triage {#triage}

[?] Πρώτη ερώτηση: πόσοι διαφορετικοί clients; Χωρίζω κάθε εγγραφή στα εισαγωγικά, οπότε το έκτο πεδίο είναι το User-Agent, και μετράω.

```bash
awk -F'"' '{print $6}' access.log | sort | uniq -c
```

![Τρεις εγγραφές από curl και 37 από Chrome](/assets/img/juice-shop-logs/clients.webp "Απόδειξη 2. Δύο clients: curl και browser.")

[+] Ένας browser και ένα `curl`. Το User-Agent το δηλώνει ο ίδιος ο client και αλλάζει εύκολα, οπότε το κρατάω ως ένδειξη και όχι ως ταυτότητα.

[-] Το `curl` έχει τρεις εγγραφές. Στο report όμως έστειλα οκτώ requests με `curl`. Πέντε λείπουν.

## LOG-01: Blind spot στο /ftp {#log-01}

[?] Ξεκινάω από το σοβαρότερο, το JS-02. Ως control ψάχνω και το `/nothing-here`, που ζητήθηκε στο ίδιο βήμα και με το ίδιο tool. Αν λείπουν και τα δύο, ο logger δεν δούλευε. Αν λείπει μόνο το ένα, το πρόβλημα είναι στο συγκεκριμένο path.

```bash
grep -cE '"(GET|HEAD) /ftp' access.log
grep -c 'nothing-here' access.log
```

![Μηδέν εγγραφές για το /ftp και δύο για το nothing-here](/assets/img/juice-shop-logs/blind-spot.webp "Απόδειξη 3. Μηδέν για το /ftp, δύο για το control.")

[-] Κανένα request προς το `/ftp`. Ο logger δούλευε, άρα έχω blind spot σε αυτό το path.

[?] Ίσως υπάρχει έμμεσο ίχνος. Ψάχνω το `/ftp` σε όλα τα πεδία της εγγραφής, όχι μόνο στο request.

```bash
grep '/ftp' access.log
```

![Μία εγγραφή για το favicon.ico, με Referer το /ftp/](/assets/img/juice-shop-logs/referer.webp "Απόδειξη 4. Ο browser ζήτησε το favicon και δήλωσε από ποια σελίδα.")

[+] Το request είναι για το `favicon.ico`, αλλά ο Referer είναι `http://localhost:3000/ftp/`. Στις 14:06:50 κάποιος είχε το listing ανοιχτό σε browser. Το `acquisitions.md` το είχα κατεβάσει με `curl`, που δεν στέλνει Referer. Για το ίδιο το έγγραφο δεν υπάρχει κανένα ίχνος.

[?] Στο Express κάθε request περνάει από τα middleware με τη σειρά που δηλώθηκαν. Όποιο στείλει response σταματάει την αλυσίδα. Αν ο logger δηλώνεται μετά το `/ftp`, δεν το βλέπει ποτέ.

```bash
grep -nE "use\('/ftp',|combined" juice-shop_20.5.0/build/server.js
```

![Το /ftp στη γραμμή 307 και ο logger στη γραμμή 372](/assets/img/juice-shop-logs/order.webp "Απόδειξη 5. Πρώτα το /ftp, 65 γραμμές μετά ο logger.")

[+] Root cause: το `/ftp` δηλώνεται στη γραμμή 307 και ο logger στη 372. Το ίδιο ισχύει για κάθε static αρχείο που σερβίρεται πριν από τον logger. Γι' αυτό λείπουν και τα requests για την αρχική σελίδα και το `main.js`.

| LOG-01 | Low |
|---|---|
| **Classification** | <span class="id">CWE-778</span>, <span class="id">OWASP A09:2025</span> |
| **Evidence** | [3](#evidence-3), [4](#evidence-4), [5](#evidence-5) |
| **Impact** | Data exfiltration από το `/ftp/` χωρίς ίχνος. Στο incident response δεν μπορώ να πω ποια αρχεία διέρρευσαν |
| **Remediation** | Ο logger γίνεται το πρώτο middleware. Σε production, access log και στο reverse proxy |
| **Retest** | Το request για το `acquisitions.md` εμφανίζεται στο log: [9](#evidence-9) |

## Correlation για τα άλλα δύο {#correlation}

[?] Το JS-01 είναι client-side route, άρα το `score-board` δεν θα υπάρχει στο log. Η σελίδα όμως, μόλις φορτώσει, κάνει τα δικά της API calls. Ψάχνω αυτά.

```bash
grep -c 'score-board' access.log
awk '{print $4, $7}' access.log | grep -E 'sort=name|Hints|tags'
```

![Μηδέν για το score-board, αλλά τρία API calls στις 14:06:43 και 14:06:44](/assets/img/juice-shop-logs/route.webp "Απόδειξη 6. Το route λείπει, τα API calls της σελίδας όχι.")

[+] Μέσα σε ένα δευτερόλεπτο ο browser ζήτησε όλα τα challenges, τα hints και τα tags τους. Στο υπόλοιπο log το pattern δεν ξαναεμφανίζεται. Είναι behavioral indicator για το Score Board, όχι απόδειξη.

[?] Το JS-03 έγραψε στη βάση, άρα θα υπάρχει POST. Το access log δεν κρατάει request body, οπότε την τιμή του rating θα τη βρω στο ίδιο το record.

```bash
grep 'POST' access.log
curl -s localhost:3000/api/Feedbacks | grep -o 'No stars[^}]*'
```

![Το POST στις 14:07:39 με 201 και το record με createdAt στο ίδιο δευτερόλεπτο](/assets/img/juice-shop-logs/post.webp "Απόδειξη 7. Ίδιο δευτερόλεπτο στο log και στο createdAt.")

[+] Το POST έγινε στις 14:07:39 και το `createdAt` του record είναι 14:07:39.466. Το correlation δένει τον client από το log με το `"rating":0` στη βάση.

## Remediation {#fix}

Κρατάω backup, ανοίγω το `build/server.js` και μεταφέρω ολόκληρο το block `HTTP request logging` πάνω από το `Compression for all requests`. Είναι 10 γραμμές, μαζί με το comment.

```bash
cp juice-shop_20.5.0/build/server.js server.js.bak
nano juice-shop_20.5.0/build/server.js
grep -nE "use\('/ftp',|combined" juice-shop_20.5.0/build/server.js
```

![Τώρα ο logger είναι στη γραμμή 214 και το /ftp στη 317](/assets/img/juice-shop-logs/fixed.webp "Απόδειξη 8. Η σειρά άλλαξε: πρώτα ο logger.")

[+] Ο logger είναι πλέον πρώτος. Κάνω restart το lab και επαναλαμβάνω ακριβώς το request που είχε χαθεί.

```bash
curl -s localhost:3000/ftp/acquisitions.md -o /dev/null
tail -n 1 juice-shop_20.5.0/logs/access.log.*
```

![Το GET για το acquisitions.md στο log, με 200 και 909 bytes](/assets/img/juice-shop-logs/retest.webp "Απόδειξη 9. Το ίδιο request, τώρα με εγγραφή.")

[+] Retest passed. Έχω ώρα, client, αρχείο, status και μέγεθος. Το κόστος είναι ότι τώρα καταγράφονται και όλα τα static αρχεία, άρα το log μεγαλώνει πιο γρήγορα.

## Detection {#detection}

[?] Αφού το event υπάρχει στο log, μπορώ να γράψω rule. Το μόνο αρχείο στο `/ftp/` με δημόσιο link είναι το `legal.md`. Ό,τι άλλο ζητηθεί από εκεί αξίζει alert.

```bash
tail -n 0 -F juice-shop_20.5.0/logs/access.log.* | grep --line-buffered '"GET /ftp/' | grep -v 'legal.md'
```

Από δεύτερο τερματικό ζητάω πρώτα το `legal.md` και μετά το `acquisitions.md`.

![Μόνο το request για το acquisitions.md εμφανίζεται](/assets/img/juice-shop-logs/alert.webp "Απόδειξη 10. Δύο requests, ένα alert.")

[+] True positive για το `acquisitions.md`, κανένα false positive για το `legal.md`. Σε production το ίδιο rule μπαίνει στο SIEM.

## Coverage {#coverage}

| Finding | Πριν | Μετά |
|---|---|---|
| <span class="id">[JS-01](/posts/juice-shop-report/#js-01)</span> | Behavioral indicator | Ίδιο |
| <span class="id">[JS-02](/posts/juice-shop-report/#js-02)</span> | Κανένα άμεσο ίχνος | Πλήρης εγγραφή και alert |
| <span class="id">[JS-03](/posts/juice-shop-report/#js-03)</span> | Client και ώρα, όχι η τιμή | Ίδιο. Η τιμή θέλει application log |

Ένα log που δεν δείχνει τίποτα δεν σημαίνει ότι δεν έγινε τίποτα. Πριν βασιστώ σε αυτό, στέλνω ένα γνωστό request και ελέγχω ότι καταγράφεται.

**Limitations.** Όλα έτρεξαν στον ίδιο υπολογιστή, γι' αυτό η IP είναι παντού `::1`. Σε πραγματικό περιστατικό το correlation θα ξεκινούσε από την IP και το session.

**References.** [CWE-778: Insufficient Logging](https://cwe.mitre.org/data/definitions/778.html), [OWASP A09:2025 Security Logging and Alerting Failures](https://top10.owasp.org/2025/A09_2025-Security_Logging_and_Alerting_Failures/), [Express: Writing middleware](https://expressjs.com/en/4x/guide/writing-middleware/).
