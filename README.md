# m0ss1

[![Η αρχική σελίδα: ένα παράθυρο terminal με τους φακέλους και τα νεότερα άρθρα](.github/home.png)](https://mossygr.github.io)

Ο κώδικας και τα άρθρα του **[mossygr.github.io](https://mossygr.github.io)**: κατασκευές με ESP32 και Raspberry Pi, οδηγοί βήμα βήμα και security labs, στα ελληνικά και στα αγγλικά. [English below](#english)

## Τι θα βρεις

| Φάκελος | Περιεχόμενο | Ξεκίνα από |
|---|---|---|
| [`labs/`](https://mossygr.github.io/labs/) | Labs που κατεβάζεις και τρέχεις στον υπολογιστή σου, και write-ups | [Juice Shop, το πρώτο lab](https://mossygr.github.io/posts/juice-shop/), μετά το [pentest report](https://mossygr.github.io/posts/juice-shop-report/) και το [log analysis](https://mossygr.github.io/posts/juice-shop-logs/) |
| [`projects/`](https://mossygr.github.io/projects/) | Κατασκευές με κώδικα, συνδεσμολογία και φωτογραφίες | [Ρομπότ 4WD με ESP32](https://mossygr.github.io/robot/) |
| [`guides/`](https://mossygr.github.io/guides/) | Εγκαταστάσεις και ρυθμίσεις με εικόνες | [MagentaTV στο Kodi](https://mossygr.github.io/posts/magentatv-kodi/) ή [κάμερα Xiaomi χωρίς το app](https://mossygr.github.io/posts/xiaomi-camera/) |

Τα labs είναι για εξάσκηση σε δικά σου μηχανήματα. Μη δοκιμάσεις τίποτα σε σύστημα χωρίς άδεια.

## Πώς είναι φτιαγμένο

- Στατικό site με [Astro](https://astro.build). Δεν χρειάζεται server, δεν βάζει cookies και δεν φορτώνει τίποτα από άλλα sites.
- Δικό του θέμα: κάθε σελίδα είναι παράθυρο terminal. Η σκούρα όψη είναι τυπωμένη πλακέτα και η φωτεινή το σχέδιό της.
- Διαβάζεται και χωρίς JavaScript, με πληκτρολόγιο και σε κινητό.

```sh
npm ci
npm run dev            # γράψιμο, με τα πρόχειρα ορατά
npm test               # άρθρα, αναζήτηση, Markdown και έλεγχος του build
npm run build          # τύποι, build και έλεγχος κάθε σελίδας και συνδέσμου
npm run preview        # το έτοιμο site
npm run test:browser   # αληθινός browser: διάταξη, πληκτρολόγιο, αντίθεση, αναζήτηση
```

Θέλει Node 22.23.4 ή νεότερο. Τα browser tests χρησιμοποιούν το `/usr/bin/chromium`, αν υπάρχει. Για το πώς γράφεται ένα άρθρο: [SITE_EDITING_GUIDE.md](SITE_EDITING_GUIDE.md).

| Στο repo | Τι είναι |
|---|---|
| `src/content/docs/el`, `en` | Τα άρθρα, ένα αρχείο ανά γλώσσα |
| `public/assets` | Εικόνες και αρχεία για κατέβασμα |
| `src/components`, `views`, `styles` | Το θέμα |
| `tools`, `tests` | Έλεγχοι και επεξεργασία του Markdown |
| branch `gh-pages` | Το έτοιμο site, όπως δημοσιεύεται |

## English

The source and the articles of **[mossygr.github.io](https://mossygr.github.io/en/)**: builds with ESP32 and Raspberry Pi, step-by-step guides and security labs, in Greek and English.

- **[Labs](https://mossygr.github.io/en/labs/)** that you download and run on your own computer. Start with [Juice Shop](https://mossygr.github.io/en/posts/juice-shop/), then read its [pentest report](https://mossygr.github.io/en/posts/juice-shop-report/) and the [log analysis](https://mossygr.github.io/en/posts/juice-shop-logs/) from the defending side.
- **[Builds](https://mossygr.github.io/en/projects/)** with code, wiring and photographs, such as the [4WD robot with an ESP32](https://mossygr.github.io/en/robot/).
- **[Guides](https://mossygr.github.io/en/guides/)** with pictures, such as [MagentaTV on Kodi](https://mossygr.github.io/en/posts/magentatv-kodi/) or [a Xiaomi camera without the app](https://mossygr.github.io/en/posts/xiaomi-camera/).

A static site made with [Astro](https://astro.build): no server, no cookies, nothing loaded from other sites. The terminal theme was made for this site and no other theme is used. The commands above install, test, build and preview it. Node 22.23.4 or newer is required.

The labs are for practice on your own machines. Never test a system without permission.

## Άδειες / Licences

The code is under the [MIT licence](LICENSE). Texts, photographs and drawings are © mossygr. The fonts Tektur, Commissioner and JetBrains Mono are under the SIL Open Font License; their licences are published with the site in [`/assets/licenses/`](public/assets/licenses/).
