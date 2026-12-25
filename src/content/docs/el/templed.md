---
title: "Templed"
description: "Εξερευνώντας το Templed του Hack The Box, με σημειώσεις και στιγμιότυπα από τη διαδρομή επίλυσης της πρόκλησης."
section: lab
date: "2020-10-06T10:00:00+03:00"
permalink: "/posts/Templed/"
image:
  path: /assets/img/templed/challenge.webp
  alt: "Η σελίδα της πρόκλησης Templed, με τον σύνδεσμο λήψης"
lab:
  platform: Hack The Box
  kind: challenge
  topic: Crypto
  tools: [Python]
---

![Η σελίδα της πρόκλησης Templed, με τον σύνδεσμο λήψης](/assets/img/templed/challenge.webp)

## Prerequrements

* kali linux
* Αρχικά βλέπουμε ένα download συνδεσμο και ενα password για το zip file που θα κατεβάσουμε. Αφού τα κάνουμε όλα αυτά βλέπουμε την παρακάτω εικόνα.

![Το μήνυμα της πρόκλησης, γραμμένο με αριθμητικά σύμβολα μοναχών](/assets/img/templed/message.webp)

Με βάση το όνομα της εικόνας και έπειτα απο research βρίκα ότι τα σύμβολα που απεικονίζονται ανήκουν σε αρχαία σύμβολα.

## Reversing "Numbers Of Monks"

![Πίνακας με τα αριθμητικά σύμβολα των μοναχών, από το 1 έως το 9000](/assets/img/templed/monk-numerals.webp)

Με βάση αυτα τα σύμβολα κάνουμε `decrypting` και βρίσκουμε το νούμερο του κάθε συμβόλου. Παρακάτω η εικόνα που εξηγεί πως ακριβώς γινεται.

![Κάθε σύμβολο του μηνύματος με τον αριθμό που του αντιστοιχεί](/assets/img/templed/decoding.webp)

## Python to ascii

Έπειτα με ένα πολύ απλό `python` script θα μετατρέψω τους αριθμούς σε γράμματα ώστε να πάρουμε το flag. Παρακάτω ο python κώδικας. 

```python
to_ascii = [ 72, 84, 66, 123, 77, 48, 78, 107, 115, 95, 107, 78, 51, 119, 33, 125 ]

for i in to_ascii:
    print(chr(i), end =" ")
```
## The flag

![Το script της Python μετατρέπει τους αριθμούς σε χαρακτήρες](/assets/img/templed/result.webp)

