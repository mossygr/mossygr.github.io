---
title: "Brutus: από το SSH brute force στο persistence, με δύο logs"
short: "Brutus"
description: "Sherlock του Hack The Box: πώς το auth.log και το wtmp δείχνουν ποιος μπήκε με brute force, τι άφησε πίσω του και τι δεν μπορούμε να αποδείξουμε."
section: lab
date: "2026-12-25T23:50:00+02:00"
tags: [Linux, Forensics]
image:
  path: /assets/img/brutus/sessions.webp
  alt: "Τα sessions 34 και 37 στο auth.log"
lab:
  platform: Hack The Box
  kind: challenge
  topic: Blue team
  tools: [grep, awk, utmp.py]
---

| | |
|---|---|
| **Πηγές** | `auth.log` και `wtmp` από έναν Linux server με Confluence |
| **Σενάριο** | Brute force στο SSH του server |
| **Ερώτηση** | Μπήκε ο attacker, και τι έκανε μετά; |
| **Απάντηση** | Ναι, ως `root`. Έφτιαξε λογαριασμό με `sudo` και διάβασε τα password hashes |

**Executive summary.** Η IP `65.2.161.68` βρήκε με brute force τον κωδικό του `root` μέσα σε δευτερόλεπτα. Ένα λεπτό αργότερα συνδέθηκε χειροκίνητα, έφτιαξε τον χρήστη `cyberjunkie` με δικαιώματα `sudo`, διάβασε το `/etc/shadow` και ζήτησε με `curl` ένα εργαλείο persistence. Στο τέλος του log ήταν ακόμα συνδεδεμένος.

> **Τι χρειάζεσαι.** Το αρχείο του Brutus από τα Sherlocks του Hack The Box, ένα terminal Linux και Python 3. Ο κωδικός του zip γράφεται στη σελίδα του. Ο οδηγός έχει όλες τις απαντήσεις: αν θέλεις να το λύσεις πρώτα, σταμάτα μετά το Triage.

Τα σημάδια: `[?]` η υπόθεση, `[+]` τι επιβεβαίωσε το evidence, `[-]` τι δεν βγήκε.

## Acquisition {#acquisition}

Κρατάω πρώτα τα hashes, για να μπορώ να αποδείξω ότι τα αρχεία δεν άλλαξαν στην πορεία. Μετά κοιτάω πόσες εγγραφές έχω και ποιο διάστημα καλύπτουν.

```bash
sha256sum auth.log wtmp
wc -l auth.log
head -n 1 auth.log
tail -n 1 auth.log
```

![Τα hashes, οι 385 γραμμές και η πρώτη και η τελευταία εγγραφή](/assets/img/brutus/acquisition.webp "Απόδειξη 1. 385 εγγραφές, από τις 06:18:01 ως τις 06:41:01.")

[+] Έχω 23 λεπτά από την 6η Μαρτίου. Το `auth.log` δεν γράφει ούτε έτος ούτε timezone. Θα τα βρω από το `wtmp`.

## Triage {#triage}

[?] Ποια services γράφουν στο log; Το πέμπτο πεδίο κάθε εγγραφής είναι το όνομα της διεργασίας.

```bash
awk '{print $5}' auth.log | cut -d'[' -f1 | sort | uniq -c | sort -rn
```

![257 εγγραφές από το sshd και μία από το useradd](/assets/img/brutus/triage.webp "Απόδειξη 2. Κυριαρχεί το sshd, αλλά υπάρχει και useradd.")

[+] Οι 257 από τις 385 εγγραφές είναι του `sshd`. Υπάρχουν όμως και `groupadd`, `useradd`, `usermod`: κάποιος πείραξε λογαριασμούς μέσα σε αυτά τα 23 λεπτά.

## Brute force {#brute-force}

[?] Αν έγινε brute force, μία IP θα έχει πολλές αποτυχίες σε λίγο χρόνο. Μετράω τις αποτυχίες ανά IP και μετά κοιτάω την πρώτη και την τελευταία.

```bash
grep 'Failed password' auth.log | grep -oE 'from [0-9.]+' | sort | uniq -c
grep 'Failed password' auth.log | sed -n '1p;$p' | cut -d' ' -f4,6-
```

Το `cut` κρύβει την ημερομηνία και το hostname, που είναι ίδια σε όλες τις εγγραφές.

![48 αποτυχίες από την 65.2.161.68, από τις 06:31:33 ως τις 06:31:42](/assets/img/brutus/failed.webp "Απόδειξη 3. 48 αποτυχίες σε 9 δευτερόλεπτα, όλες από μία IP.")

[+] Πέντε προσπάθειες το δευτερόλεπτο δεν γίνονται με το χέρι. Είναι αυτοματοποιημένο brute force από τη `65.2.161.68`.

## Initial access {#initial-access}

[?] Οι αποτυχίες από μόνες τους είναι θόρυβος. Το ερώτημα είναι αν η ίδια IP έχει και επιτυχία.

```bash
grep 'Accepted' auth.log | cut -d' ' -f4,6-
```

![Τέσσερις επιτυχημένες συνδέσεις, οι τρεις από την 65.2.161.68](/assets/img/brutus/accepted.webp "Απόδειξη 4. Η IP του brute force μπήκε τρεις φορές.")

[+] Η `65.2.161.68` μπήκε ως `root` στις 06:31:40, ενώ το brute force έτρεχε ακόμα.

[?] Υπάρχει όμως και ένα login του `root` από τη `203.101.190.9`. Δεύτερος attacker ή ο διαχειριστής; Το `wtmp` κρατάει το ιστορικό των logins, άρα μου δίνει baseline. Είναι binary, γι' αυτό το διαβάζω με το `utmp.py` που έρχεται μαζί με τα αρχεία.

```bash
TZ=UTC python3 utmp.py wtmp | grep '"USER"' | cut -f5,6,10
```

![Η 203.101.190.9 μπαίνει από τον Ιανουάριο, η 65.2.161.68 μόνο στις 6 Μαρτίου](/assets/img/brutus/baseline.webp "Απόδειξη 5. Το ιστορικό των logins. Μόνο οι δύο τελευταίες εγγραφές είναι ξένες.")

[+] Η `203.101.190.9` συνδέεται από τον Ιανουάριο, άρα πιθανότατα είναι ο διαχειριστής. Η `65.2.161.68` δεν υπάρχει πριν από τις 6 Μαρτίου 2024.

> **Παγίδα με την ώρα.** Το `utmp.py` τυπώνει την ώρα του δικού σου υπολογιστή. Χωρίς το `TZ=UTC`, στην Ελλάδα θα έβλεπα 08:32:45 αντί για 06:32:45 και το timeline θα είχε λάθος δύο ωρών.

[?] Το `auth.log` γράφει δύο logins του `root` από τον attacker, το `wtmp` μόνο ένα. Ελέγχω πόσο κράτησε το καθένα.

```bash
grep -E 'New session|logged out' auth.log | cut -d' ' -f4,6-
```

![Το session 34 ανοίγει και κλείνει στις 06:31:40, το session 37 ανοίγει στις 06:32:44](/assets/img/brutus/sessions.webp "Απόδειξη 6. Το session 34 κράτησε λιγότερο από ένα δευτερόλεπτο, το 37 σχεδόν πέντε λεπτά.")

[+] Το session 34 είναι το εργαλείο που βρήκε τον κωδικό και αποσυνδέθηκε. Δεν άνοιξε terminal, γι' αυτό λείπει από το `wtmp`. Το session 37 είναι άνθρωπος: το `wtmp` δείχνει terminal στις 06:32:45, ένα δευτερόλεπτο μετά την αποδοχή του κωδικού.

## Persistence {#persistence}

[?] Με πρόσβαση `root`, η επόμενη κίνηση είναι συνήθως ένας δεύτερος τρόπος εισόδου. Το `useradd` του Triage ταιριάζει.

```bash
grep -E 'useradd|usermod|passwd\[' auth.log | cut -d' ' -f4,6-
```

![Δημιουργία του cyberjunkie στις 06:34:18 και προσθήκη στο group sudo στις 06:35:15](/assets/img/brutus/account.webp "Απόδειξη 7. Νέος χρήστης, κωδικός και μέλος του group sudo, σε ένα λεπτό.")

[+] Έφτιαξε τον `cyberjunkie` και τον έβαλε στο group `sudo`. Η εντολή δόθηκε από το `/dev/pts/1`, το terminal του session 37. Αν αλλάξει ο κωδικός του `root`, ο attacker έχει ακόμα πρόσβαση.

## Privileged actions {#privileged-actions}

[?] Στις 06:37:24 κλείνει το session 37 και 10 δευτερόλεπτα μετά μπαίνει ο `cyberjunkie`. Κάθε `sudo` γράφει στο `auth.log` ολόκληρη την εντολή.

```bash
grep 'COMMAND=' auth.log | cut -d' ' -f4,6-
```

![cat στο /etc/shadow και curl στο linper.sh](/assets/img/brutus/commands.webp "Απόδειξη 8. Οι δύο εντολές που έτρεξε με sudo.")

[+] Διάβασε το `/etc/shadow`, άρα θεωρώ εκτεθειμένα τα hashes όλων των λογαριασμών. Μετά ζήτησε το `linper.sh`, που το repository του το περιγράφει ως Linux Persistence Toolkit.

## Scope {#scope}

[?] Έτρεξε το `linper.sh`; Και αποσυνδέθηκε ποτέ; Μετράω ό,τι γράφτηκε μετά το `curl` εκτός από το cron, και ψάχνω το τέλος του session 49.

```bash
awk '$3 > "06:39:39"' auth.log | grep -vc CRON
grep -c 'Session 49 logged out' auth.log
```

![Μηδέν εγγραφές και στις δύο αναζητήσεις](/assets/img/brutus/open.webp "Απόδειξη 9. Καμία εγγραφή μετά το curl και κανένα logout.")

[-] Το log δεν δείχνει εκτέλεση του script. Δεν δείχνει ούτε ότι δεν έτρεξε: το `auth.log` γράφει τις εντολές του `sudo`, όχι ό,τι τρέχει ο χρήστης στο shell του.

[+] Το session 49 δεν έκλεισε. Τη στιγμή που πάρθηκε το log, ο attacker ήταν ακόμα συνδεδεμένος.

## Timeline {#timeline}

Όλες οι ώρες είναι UTC, 6 Μαρτίου 2024.

| Ώρα | Γεγονός | Απόδειξη |
|---|---|---|
| 06:31:33 | Πρώτη αποτυχία από τη `65.2.161.68` | [3](#evidence-3) |
| 06:31:40 | Το εργαλείο βρίσκει τον κωδικό του `root` | [4](#evidence-4), [6](#evidence-6) |
| 06:32:45 | Χειροκίνητη σύνδεση ως `root`, session 37 | [5](#evidence-5), [6](#evidence-6) |
| 06:34:18 | Νέος χρήστης `cyberjunkie` | [7](#evidence-7) |
| 06:35:15 | Ο `cyberjunkie` στο group `sudo` | [7](#evidence-7) |
| 06:37:35 | Σύνδεση ως `cyberjunkie`, session 49 | [5](#evidence-5), [6](#evidence-6) |
| 06:37:57 | Ανάγνωση του `/etc/shadow` | [8](#evidence-8) |
| 06:39:38 | `curl` προς το `linper.sh` | [8](#evidence-8) |

## MITRE ATT&CK {#attack}

| Technique | Τι είδα |
|---|---|
| [T1110](https://attack.mitre.org/techniques/T1110/) Brute Force | 48 αποτυχίες σε 9 δευτερόλεπτα |
| [T1078.003](https://attack.mitre.org/techniques/T1078/003/) Valid Accounts: Local Accounts | Login ως `root` με τον σωστό κωδικό |
| [T1136.001](https://attack.mitre.org/techniques/T1136/001/) Create Account: Local Account | Ο χρήστης `cyberjunkie` |
| [T1098.007](https://attack.mitre.org/techniques/T1098/007/) Additional Local or Domain Groups | Προσθήκη στο group `sudo` |
| [T1003.008](https://attack.mitre.org/techniques/T1003/008/) /etc/passwd and /etc/shadow | Το `cat /etc/shadow` |
| [T1105](https://attack.mitre.org/techniques/T1105/) Ingress Tool Transfer | Το `curl` στο `linper.sh` |

## Detection {#detection}

[?] Alert σε κάθε αποτυχία θα χτυπούσε όλη μέρα. Αυτό που έχει σημασία είναι επιτυχία από IP που μόλις απέτυχε πολλές φορές. Βάζω όριο τις πέντε.

```bash
awk '/Failed password/ {n[$(NF-3)]++}
/Accepted/ && n[$(NF-3)] >= 5 {print $3, $9, $(NF-3), n[$(NF-3)]}' auth.log
```

![Τρία alerts, όλα για την 65.2.161.68](/assets/img/brutus/rule.webp "Απόδειξη 10. Ώρα, χρήστης, IP και πόσες αποτυχίες είχαν προηγηθεί.")

[+] Το πρώτο alert βγαίνει στις 06:31:40, σχεδόν τρία λεπτά πριν δημιουργηθεί ο `cyberjunkie`. Κανένα false positive για τη `203.101.190.9`. Σε production ο ίδιος κανόνας μπαίνει στο SIEM, με χρονικό παράθυρο.

## Response {#response}

1. **Containment.** Απομόνωση του server από το δίκτυο χωρίς reboot, γιατί το session 49 είναι ενεργό και η μνήμη είναι evidence.
2. **Eradication.** Ο attacker είχε `root` και δεν ξέρω αν έτρεξε το `linper.sh`. Στήνω τον server από καθαρό image, δεν τον καθαρίζω.
3. **Credentials.** Αλλαγή κωδικού σε όλους τους λογαριασμούς του `/etc/shadow`, και όπου αλλού χρησιμοποιείται ο ίδιος.
4. **Hardening.** `PermitRootLogin no` και `PasswordAuthentication no` στο `sshd_config`, σύνδεση μόνο με keys.
5. **Logging.** Αποστολή των logs σε άλλο μηχάνημα και `auditd`, για να φαίνεται και ό,τι τρέχει χωρίς `sudo`.

**Περιορισμοί.** Έχω δύο logs και όχι τον δίσκο ή τη μνήμη. Το `wtmp` και το `auth.log` μπορεί να τα αλλάξει όποιος έχει `root`. Εδώ συμφωνούν μεταξύ τους, και αυτό τα κάνει πιο αξιόπιστα.

**Αναφορές.** [Brutus στο Hack The Box](https://app.hackthebox.com/sherlocks/Brutus), [utmp(5)](https://manpages.debian.org/trixie/manpages/utmp.5.en.html), [sshd_config(5)](https://man.openbsd.org/sshd_config), [linper](https://github.com/montysecurity/linper).
