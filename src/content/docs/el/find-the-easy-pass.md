---
title: "Find The Easy Pass"
description: "Αναζητώντας τον κωδικό στην πρόκληση Find The Easy Pass: παρατήρηση του προγράμματος και βήματα στο περιβάλλον αποσφαλμάτωσης."
section: lab
date: "2020-10-05T10:00:00+03:00"
permalink: "/posts/Find-The-Easy-Pass/"
image:
  path: /assets/img/find-the-easy-pass/ollydbg.webp
  alt: "Το μενού του OllyDbg για την αναζήτηση κειμένων"
lab:
  platform: Hack The Box
  kind: challenge
  topic: Reversing
  tools: [OllyDbg]
---

### Prerequirement

`Για Kali`
* wine
* OllyDbg

`Για Windows`
* OllyDbg

### Reversing

Εγώ θα χρησιμοποιήσω kali. Αρχικά τρέχω το OllyDbg με wine.

```shell
wine OLLYDBG.EXE
```
Έπειτα όπως είναι λογικό `File -> Open > EasyPass.exe`

![Το μενού του OllyDbg για την αναζήτηση κειμένων](/assets/img/find-the-easy-pass/ollydbg.webp)

Όπως φαίνεται και απο το παραπάνω screen θα αναζητήσουμε σαν text το `password` ωστε να προσανατολιστούμε στον κώδικα.

![Τα κείμενα που βρέθηκαν μέσα στο πρόγραμμα](/assets/img/find-the-easy-pass/strings.webp)

Πατώντας δυο φορές στο `Good Job Congratulations!` μας πηγαίνει στην παρακάτω εικόνας.

![Ο κώδικας assembly γύρω από το μήνυμα επιτυχίας](/assets/img/find-the-easy-pass/assembly.webp)

Εκεί βλέπουμε οτι καλεί την fuction `EasyPass` μετά πηγαίνει στο instruction `JNZ` το ο οποίο ουσιαστικά σημαίνει `Jump if not zero`. Δηλαδή συγκρίνει το string που δείνουμε με το σωστό string και αν είναι σωστό μας δίνει το μήνυμα Good Job. Congratulation. 
Άρα μια καλη ιδέα είναι να βάλουμε ένα `breakpoing` στο `CALL` instuction και να τρέξουμε σε εκείνο το σημέιο στο πρόγραμμα για να δούμε με πιο sting στο συγκρίνει.

![Το μενού Breakpoint του OllyDbg](/assets/img/find-the-easy-pass/breakpoint.webp)

Όταν τρέχουμε το πρόγραμμα μας ζητάει να βάλουμε ενα κωδικό και έπειτα να πατήσουμε check. Βάζουμε σαν κωδικό test_pass και πατάμε check. Στα αριστερά βλεπουμε οτι το string που του δώσαμε το συγρκίνει με το string που πρέπει να πάρει ώστε να ικανοποιηθει η συνθήκη. Το sting με το οποιο συγρίνετε το δικό μας είναι και το `flag`.

![Το πρόγραμμα σε εκτέλεση, δίπλα στους καταχωρητές του OllyDbg](/assets/img/find-the-easy-pass/registers.webp)

