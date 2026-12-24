---
key: magentatv-kodi
lang: el
type: guide
title: "MagentaTV στο Kodi: οδηγός βήμα βήμα για κάθε συσκευή"
description: "Πώς βάζουμε το ανεπίσημο πρόσθετο MagentaTV GR σε Windows, Android TV, macOS, Linux, LibreELEC ή Raspberry Pi, συνδεόμαστε με QR και βλέπουμε κανάλια, replay και ταινίες."
date: "2026-12-24T12:00:00+02:00"
permalink: /posts/magentatv-kodi/
categories: [Raspberry Pi]
tags: [kodi, magentatv, raspberry pi, widevine]
image:
  path: /assets/img/magentatv-kodi/cover-1200.webp
  alt: "Το αρχικό μενού του πρόσθετου MagentaTV GR στο Kodi"
toc: true
---

Έχω συνδρομή MagentaTV και ήθελα να τη βλέπω στο Kodi του Raspberry Pi, όχι μέσα από browser, όπου η εικόνα κολλούσε. Έτσι βγήκε το **MagentaTV GR**, ένα πρόσθετο που ανοίγει τη δική σου συνδρομή κατευθείαν στο Kodi.

> **Ανεπίσημο.** Δεν συνδέεται με την Deutsche Telekom, την COSMOTE TELEKOM ή το MagentaTV και δεν έχει την έγκρισή τους. Χρειάζεται ενεργή συνδρομή. Δες τους όρους της υπηρεσίας πριν το χρησιμοποιήσεις. Αν αλλάξει κάτι στην υπηρεσία, μπορεί να σταματήσει να δουλεύει.

## Τι θα έχεις στο τέλος

- Τα κανάλια του πακέτου σου.
- Replay έως 7 ημέρες πίσω και «από την αρχή», όπου το επιτρέπει το κανάλι.
- Ταινίες, σειρές, ντοκιμαντέρ, παιδικά και αναζήτηση.
- Ελληνικούς υπότιτλους σε ξένο ήχο, ή ελληνικό ήχο όπου δεν υπάρχουν υπότιτλοι.

Τίτλοι που θέλουν ενοικίαση ή αγορά δεν εμφανίζονται. Το πρόσθετο δεν κατεβάζει και δεν γράφει προγράμματα.

## Τι θα χρειαστείς

1. **Kodi 21 (Omega) ή νεότερο.**
2. **Ενεργή συνδρομή MagentaTV στην Ελλάδα.**
3. **Την εφαρμογή Telekom στο κινητό**, συνδεδεμένη στον λογαριασμό σου. Με αυτή θα σκανάρεις το QR.

### Σε ποιες συσκευές δουλεύει

| Συσκευή | Κατάσταση |
| --- | --- |
| Raspberry Pi 4 με Debian 13 ή Raspberry Pi OS | **Δοκιμασμένο.** Εκεί το χρησιμοποιώ |
| Windows, macOS, Android και Android TV, άλλο Linux, LibreELEC | Το πρόσθετο εγκαθίσταται και τα εξαρτήματα υπάρχουν, αλλά **δεν το έχω δοκιμάσει** |
| iPhone, iPad, Apple TV | Όχι. Δεν υπάρχει Widevine για το Kodi τους |

Αν το δοκιμάσεις σε κάτι άλλο, γράψε μου αν έπαιξε.

## Βήμα 1: Βάλε το Kodi

Βρες τη συσκευή σου. Αν έχεις ήδη Kodi 21, πήγαινε στο [βήμα 2](#step-2).

### Windows

1. Κατέβασε από το [kodi.tv/download](https://kodi.tv/download/) τον **Installer των 64 bit** και τρέξε τον.
2. **Μην πάρεις την έκδοση του Microsoft Store.** Εκεί δεν εγκαθίσταται το Widevine, και τα κανάλια δεν θα παίξουν.

### macOS

Κατέβασε από το [kodi.tv/download](https://kodi.tv/download/) το αρχείο για τον επεξεργαστή σου, **ARM64** για Mac με Apple Silicon ή **x86_64** για Intel. Άνοιξέ το και σύρε το Kodi στις Εφαρμογές.

### Android και Android TV

1. Εγκατάστησε το Kodi από το **Google Play**.
2. Στο πρώτο άνοιγμα δώσε **άδεια για τα αρχεία**, αλλιώς δεν θα βλέπει το zip.

Το Widevine υπάρχει ήδη μέσα στο Android.

### Raspberry Pi OS, Debian και Ubuntu

```bash
sudo apt update
sudo apt install kodi kodi-inputstream-adaptive
```

Το δεύτερο πακέτο παίζει τη ροή. Σε αυτά τα συστήματα έρχεται από το `apt` και όχι μέσα από το Kodi. Δες με `kodi --version` ότι έχεις έκδοση 21 ή νεότερη, γιατί οι παλιότερες διανομές έχουν παλιό Kodi.

### LibreELEC

Το Kodi είναι ήδη εκεί. Χρειάζεσαι **LibreELEC 12** ή νεότερο, που έχει Kodi 21.

## Βήμα 2: Κατέβασε το πρόσθετο {#step-2}

1. Κατέβασε το `plugin.video.magentagr-….zip` από τη σελίδα [Releases](https://github.com/mossygr/plugin.video.magentagr/releases/latest).
2. **Μην το αποσυμπιέσεις.** Αν ο browser σου το ανοίγει μόνος του, όπως κάνει το Safari, κατέβασέ το με άλλον.
3. Βάλε το κάπου που το βλέπει το Kodi:

| Συσκευή | Πού |
| --- | --- |
| Windows, macOS, Linux | Στον φάκελο λήψεων |
| Κινητό ή tablet Android | Στις Λήψεις |
| Android TV | Σε USB stick |
| LibreELEC | Σε USB stick ή στον κοινόχρηστο φάκελο Downloads από το δίκτυο |

## Βήμα 3: Επίτρεψε τις άγνωστες πηγές

Το Kodi δεν δέχεται πρόσθετα από αρχείο, μέχρι να του το επιτρέψεις μία φορά.

1. Στο αρχικό μενού του Kodi πάτα **Πρόσθετα**, και μετά το **εικονίδιο με το ανοιχτό κουτί** πάνω αριστερά.
2. Διάλεξε **Εγκατάσταση από αρχείο zip**.

<figure><img src="/assets/img/magentatv-kodi/zip-menu-el-1200.webp" alt="Ο περιηγητής πρόσθετων του Kodi με επιλεγμένο το Εγκατάσταση από αρχείο zip" width="1200" height="675" srcset="/assets/img/magentatv-kodi/zip-menu-el-480.webp 480w, /assets/img/magentatv-kodi/zip-menu-el-800.webp 800w, /assets/img/magentatv-kodi/zip-menu-el-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>Πρόσθετα → ανοιχτό κουτί → Εγκατάσταση από αρχείο zip.</figcaption></figure>

3. Θα βγει το μήνυμα ότι οι άγνωστες πηγές είναι κλειστές. Πάτα **Ρυθμίσεις**.

<figure><img src="/assets/img/magentatv-kodi/unknown-off-el-1200.webp" alt="Το μήνυμα του Kodi ότι η εγκατάσταση από άγνωστες πηγές είναι απενεργοποιημένη, με κουμπιά Ρυθμίσεις και Εντάξει" width="1200" height="675" srcset="/assets/img/magentatv-kodi/unknown-off-el-480.webp 480w, /assets/img/magentatv-kodi/unknown-off-el-800.webp 800w, /assets/img/magentatv-kodi/unknown-off-el-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>Μερικά μηνύματα βγαίνουν στα αγγλικά, ακόμα και στο ελληνικό Kodi.</figcaption></figure>

4. Άνοιξε τον διακόπτη **Άγνωστες πηγές** και απάντησε **Ναι** στην προειδοποίηση.

<figure><img src="/assets/img/magentatv-kodi/unknown-on-el-1200.webp" alt="Ρυθμίσεις, Σύστημα, Πρόσθετα, με ανοιχτό τον διακόπτη Άγνωστες πηγές" width="1200" height="675" srcset="/assets/img/magentatv-kodi/unknown-on-el-480.webp 480w, /assets/img/magentatv-kodi/unknown-on-el-800.webp 800w, /assets/img/magentatv-kodi/unknown-on-el-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>Ο διακόπτης πρέπει να είναι έτσι, ανοιχτός.</figcaption></figure>

Η προειδοποίηση είναι σοβαρή: ένα πρόσθετο έχει πρόσβαση στα αρχεία σου. Βάζε μόνο όσα εμπιστεύεσαι. Μετά την εγκατάσταση μπορείς να τον ξανακλείσεις.

## Βήμα 4: Εγκατάστησε το zip

1. Γύρνα πίσω και πάτα ξανά **Εγκατάσταση από αρχείο zip**.
2. Βρες το αρχείο. Ο **Αρχικός φάκελος** είναι ο προσωπικός σου φάκελος, και το USB φαίνεται με το όνομά του.
3. Διάλεξε το zip και πάτα **Εντάξει**.

<figure><img src="/assets/img/magentatv-kodi/zip-file-el-1200.webp" alt="Το παράθυρο Εγκατάσταση από αρχείο zip με επιλεγμένο το plugin.video.magentagr" width="1200" height="675" srcset="/assets/img/magentatv-kodi/zip-file-el-480.webp 480w, /assets/img/magentatv-kodi/zip-file-el-800.webp 800w, /assets/img/magentatv-kodi/zip-file-el-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>Επίλεξε το zip όπως είναι, κλειστό.</figcaption></figure>

Το Kodi κατεβάζει μόνο του ό,τι άλλο χρειάζεται. Θέλει σύνδεση στο internet και λίγα δευτερόλεπτα.

## Βήμα 5: Συνδέσου με QR

1. Στο αρχικό μενού πήγαινε **Πρόσθετα → Πρόσθετα βίντεο → MagentaTV GR**.

<figure><img src="/assets/img/magentatv-kodi/video-addons-el-1200.webp" alt="Το MagentaTV GR στα πρόσθετα βίντεο του Kodi" width="1200" height="675" srcset="/assets/img/magentatv-kodi/video-addons-el-480.webp 480w, /assets/img/magentatv-kodi/video-addons-el-800.webp 800w, /assets/img/magentatv-kodi/video-addons-el-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>Αν το βλέπεις εδώ, η εγκατάσταση πέτυχε.</figcaption></figure>

2. Διάλεξε **Σύνδεση με QR (εφαρμογή Telekom)**.

<figure><img src="/assets/img/magentatv-kodi/sign-in-el-1200.webp" alt="Το μενού πριν τη σύνδεση, με τις επιλογές Σύνδεση με QR και Ρυθμίσεις" width="1200" height="675" srcset="/assets/img/magentatv-kodi/sign-in-el-480.webp 480w, /assets/img/magentatv-kodi/sign-in-el-800.webp 800w, /assets/img/magentatv-kodi/sign-in-el-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>Πριν συνδεθείς υπάρχουν μόνο δύο επιλογές.</figcaption></figure>

3. Στο κινητό άνοιξε την εφαρμογή **Telekom → εικόνα προφίλ → Είσοδος με κωδικό QR**.
4. Σκάναρε την οθόνη. Αν αργήσεις, ο κωδικός ανανεώνεται μόνος του κάθε δύο λεπτά.

<figure><img src="/assets/img/magentatv-kodi/qr-1200.webp" alt="Η οθόνη σύνδεσης με οδηγίες και κωδικό QR, θολωμένο στη φωτογραφία" width="1200" height="675" srcset="/assets/img/magentatv-kodi/qr-480.webp 480w, /assets/img/magentatv-kodi/qr-800.webp 800w, /assets/img/magentatv-kodi/qr-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>Τον κωδικό τον έχω θολώσει. Μη δείχνεις τον δικό σου σε κανέναν.</figcaption></figure>

5. Αν το προφίλ σου έχει PIN, γράψ' το με το τηλεχειριστήριο. Δεν αποθηκεύεται.

Το Kodi μετράει ως μία συσκευή της συνδρομής σου. Αν έχεις φτάσει το όριο, αφαίρεσε μία από την επίσημη εφαρμογή.

## Βήμα 6: Βάλε το Widevine, αν σου το ζητήσει

Η ροή είναι προστατευμένη και χωρίς Widevine δεν παίζει τίποτα. Πάτα ένα κανάλι και δες τι γίνεται:

- **Παίζει:** τελείωσες, πήγαινε στο επόμενο βήμα.
- **Βγαίνει η άδεια της Google:** διάβασέ τη και πάτα **Δέχομαι**. Το Kodi το κατεβάζει και το βάζει μόνο του. Αυτό περιμένεις σε Windows, macOS, Linux και LibreELEC.

<figure><img src="/assets/img/magentatv-kodi/widevine-el-1200.webp" alt="Το παράθυρο Widevine CDM EULA με κουμπιά Δέχομαι και Ακύρωση" width="1200" height="675" srcset="/assets/img/magentatv-kodi/widevine-el-480.webp 480w, /assets/img/magentatv-kodi/widevine-el-800.webp 800w, /assets/img/magentatv-kodi/widevine-el-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>Η άδεια του Widevine βγαίνει μόνο την πρώτη φορά.</figcaption></figure>

### Αν δεν πετύχει σε Raspberry Pi OS

Στο δικό μου Raspberry Pi το Widevine ήρθε από το `apt` και το έδειξα στο Kodi με έναν σύνδεσμο:

```bash
sudo apt install libwidevinecdm0
mkdir -p ~/.kodi/cdm
ln -s /opt/WidevineCdm/gmp-widevinecdm/latest/libwidevinecdm.so ~/.kodi/cdm/
```

Κλείσε και ξανάνοιξε το Kodi.

## Βήμα 7: Δες τηλεόραση

### Κανάλια

Πάτα ένα κανάλι για να ανοίξει ζωντανά. Με το μενού περιβάλλοντος, δηλαδή το πλήκτρο **C** ή παρατεταμένο πάτημα του OK, βρίσκεις το πρόγραμμα και το replay του.

<figure><img src="/assets/img/magentatv-kodi/channels-1200.webp" alt="Η λίστα καναλιών του πρόσθετου στο Kodi" width="1200" height="675" srcset="/assets/img/magentatv-kodi/channels-480.webp 480w, /assets/img/magentatv-kodi/channels-800.webp 800w, /assets/img/magentatv-kodi/channels-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>Βλέπεις τα κανάλια του πακέτου σου.</figcaption></figure>

### Replay TV

Διάλεξε κανάλι, μετά μέρα και μετά εκπομπή. Σε ό,τι παίζει αυτή τη στιγμή γράφει «από την αρχή».

<figure><img src="/assets/img/magentatv-kodi/replay-days-1200.webp" alt="Οι ημέρες του replay, από σήμερα έως μία εβδομάδα πίσω" width="1200" height="675" srcset="/assets/img/magentatv-kodi/replay-days-480.webp 480w, /assets/img/magentatv-kodi/replay-days-800.webp 800w, /assets/img/magentatv-kodi/replay-days-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>Έως 7 ημέρες πίσω.</figcaption></figure>

<figure><img src="/assets/img/magentatv-kodi/replay-programmes-1200.webp" alt="Οι εκπομπές μιας ημέρας με την ώρα τους" width="1200" height="675" srcset="/assets/img/magentatv-kodi/replay-programmes-480.webp 480w, /assets/img/magentatv-kodi/replay-programmes-800.webp 800w, /assets/img/magentatv-kodi/replay-programmes-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>Οι εκπομπές της ημέρας, με την ώρα που παίχτηκαν.</figcaption></figure>

### Ταινίες και σειρές

Είναι οργανωμένες όπως στο MagentaTV. Αν ξέρεις τι ψάχνεις, η **Αναζήτηση** είναι πιο γρήγορη.

<figure><img src="/assets/img/magentatv-kodi/films-1200.webp" alt="Οι κατηγορίες ταινιών του πρόσθετου" width="1200" height="675" srcset="/assets/img/magentatv-kodi/films-480.webp 480w, /assets/img/magentatv-kodi/films-800.webp 800w, /assets/img/magentatv-kodi/films-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>Οι κατηγορίες αλλάζουν μαζί με την υπηρεσία.</figcaption></figure>

## Ρυθμίσεις που αξίζουν

Από το αρχικό μενού του πρόσθετου, στις **Ρυθμίσεις**. Ισχύουν από το επόμενο κανάλι ή ταινία που θα ανοίξεις.

<figure><img src="/assets/img/magentatv-kodi/settings-el-1200.webp" alt="Οι ρυθμίσεις του πρόσθετου: ποιότητα εικόνας, ελληνικοί υπότιτλοι και ελληνικός ήχος" width="1200" height="675" srcset="/assets/img/magentatv-kodi/settings-el-480.webp 480w, /assets/img/magentatv-kodi/settings-el-800.webp 800w, /assets/img/magentatv-kodi/settings-el-1200.webp 1200w" sizes="(max-width: 768px) 92vw, 720px" loading="lazy" /><figcaption>Οι προεπιλογές κάνουν για τους περισσότερους.</figcaption></figure>

- **Ποιότητα εικόνας:** «Η καλύτερη για τη συσκευή» δίνει 1080p, ή 720p σε Raspberry Pi με αδύναμο τροφοδοτικό. Μπορείς να διαλέξεις και μόνος σου.
- **Ελληνικοί υπότιτλοι σε ξένο ήχο.**
- **Ελληνικός ήχος όταν δεν υπάρχουν υπότιτλοι**, όπως σε κάποια παιδικά κανάλια.

## Αν κάτι δεν πάει καλά

| Τι βλέπεις | Τι κάνεις |
| --- | --- |
| Δεν βρίσκεις το zip μέσα στο Kodi | Σε Android δώσε στο Kodi άδεια για τα αρχεία. Αλλιώς βάλ' το σε USB |
| Η εγκατάσταση αποτυγχάνει | Έλεγξε ότι έχεις Kodi 21 και internet. Σε Debian, Ubuntu και Raspberry Pi OS βάλε το `kodi-inputstream-adaptive` |
| Τα μενού ανοίγουν αλλά δεν παίζει τίποτα | Λείπει το Widevine, δες το βήμα 6. Σε Windows έλεγξε ότι δεν έχεις την έκδοση του Microsoft Store |
| Η εικόνα κολλάει | Διάλεξε 720p στις ρυθμίσεις |
| «Παίζει ήδη σε όσες συσκευές επιτρέπει η συνδρομή» | Κλείσε την προβολή σε άλλη συσκευή |
| «Πρόσκαιρο πρόβλημα στο MagentaTV» | Δοκίμασε ξανά σε λίγο, το σφάλμα είναι της υπηρεσίας |
| «Το κανάλι δεν περιλαμβάνεται στο πακέτο σου» | Το κανάλι δεν ανήκει στη συνδρομή σου |

Για οτιδήποτε άλλο, ψάξε στο `kodi.log` γραμμές με `[magentagr]`.

### Raspberry Pi: έλεγξε το τροφοδοτικό

Στο δικό μου η τάση έπεφτε και ο επεξεργαστής έμενε στα 600 από τα 1800 MHz. Οι ταινίες σε 1080p δεν προλάβαιναν να παίξουν, ενώ στα 720p έπαιζαν κανονικά. Έλεγξέ το με:

```bash
vcgencmd get_throttled
```

Το `throttled=0x0` σημαίνει ότι όλα είναι εντάξει. Με οτιδήποτε άλλο, το Pi έχει δει χαμηλή τάση ή έχει περιορίσει την ταχύτητά του από τότε που άνοιξε. Για το Raspberry Pi 4 το σωστό τροφοδοτικό είναι 5,1 V / 3 A.

## Ενημέρωση και αφαίρεση

- **Ενημέρωση:** κατέβασε το νέο zip και κάνε ξανά το βήμα 4. Η σύνδεση και οι ρυθμίσεις μένουν.
- **Αφαίρεση:** πάτα πρώτα **Αποσύνδεση** μέσα στο πρόσθετο. Μετά, στα **Πρόσθετα βίντεο**, άνοιξε το μενού περιβάλλοντος του MagentaTV GR και διάλεξε πληροφορίες και απεγκατάσταση.

## Τι γίνεται με τα στοιχεία μου

Το πρόσθετο δεν ζητά και δεν αποθηκεύει κωδικό. Η σύνδεση μένει μόνο στο Kodi σου, στον φάκελο `userdata/addon_data/plugin.video.magentagr`. Μην τον δώσεις σε κανέναν, γιατί δίνει πρόσβαση στη συνδρομή σου. Με την **Αποσύνδεση** σβήνεται.

## Πηγές

- [Λήψη του Kodi](https://kodi.tv/download/)
- [InputStream Adaptive: DRM και Widevine](https://github.com/xbmc/inputstream.adaptive/wiki/Integration-DRM)
- [InputStream Helper, που εγκαθιστά το Widevine](https://github.com/emilsvennesson/script.module.inputstreamhelper)
