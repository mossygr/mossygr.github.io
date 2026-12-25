export const languages = ['el', 'en'] as const;
export type Language = (typeof languages)[number];

export const site = {
  name: 'm0ss1',
  url: 'https://mossygr.github.io',
  repository: 'https://github.com/mossygr/mossygr.github.io',
};

export const prefix = (lang: Language) => (lang === 'en' ? '/en/' : '/');

/** The three kinds of article, in the order of the menu. */
export const sections = {
  build: {
    path: 'projects/',
    el: { name: 'Κατασκευές', one: 'Κατασκευή', short: 'Ρομπότ, κονσόλες, καλώδια', lead: 'Ρομπότ, φορητές κονσόλες και ό,τι άλλο έχει καλώδια.' },
    en: { name: 'Builds', one: 'Build', short: 'Robots, consoles, wires', lead: 'Robots, handheld consoles and anything else with wires.' },
  },
  guide: {
    path: 'guides/',
    el: { name: 'Οδηγοί', one: 'Οδηγός', short: 'Εγκαταστάσεις με εικόνες', lead: 'Εγκαταστάσεις και ρυθμίσεις βήμα βήμα, με εικόνες.' },
    en: { name: 'Guides', one: 'Guide', short: 'Installing things, with pictures', lead: 'Installing and setting things up, step by step, with pictures.' },
  },
  lab: {
    path: 'labs/',
    el: { name: 'Labs', one: 'Lab', short: 'Ασφάλεια για αρχάριους', lead: 'Ασκήσεις ασφάλειας για αρχάριους: labs που κατεβάζεις και λύνεις στον υπολογιστή σου, και οι πρώτες μου ασκήσεις στο Hack The Box και το TryHackMe.' },
    en: { name: 'Labs', one: 'Lab', short: 'Security for beginners', lead: 'Security exercises for beginners: labs you download and solve on your own computer, and my first exercises on Hack The Box and TryHackMe.' },
  },
} as const;
export type Section = keyof typeof sections;
export const sectionKeys = Object.keys(sections) as Section[];

/** The categories of the labs page, in its order. One without a lab stays off the page until its first one. */
export const labTopics = {
  Web: { el: 'εφαρμογές, sites και API', en: 'applications, sites and APIs' },
  Network: { el: 'services, shares και πρωτόκολλα', en: 'services, shares and protocols' },
  Linux: { el: 'machines με Linux', en: 'Linux machines' },
  Windows: { el: 'machines με Windows', en: 'Windows machines' },
  Crypto: { el: 'κρυπτογραφία και κωδικοποιήσεις', en: 'cryptography and encodings' },
  Reversing: { el: 'ανάλυση εκτελέσιμων', en: 'taking binaries apart' },
  'Blue team': { el: 'logs, forensics και detection', en: 'logs, forensics and detection' },
} as const;
export type LabTopic = keyof typeof labTopics;
export const labTopicKeys = Object.keys(labTopics) as [LabTopic, ...LabTopic[]];

const el = {
  locale: 'el-GR',
  tagline: 'Hardware, Linux και ασφάλεια, βήμα βήμα',
  description: 'Κατασκευές με ESP32 και Raspberry Pi, οδηγοί βήμα βήμα και labs ασφάλειας για αρχάριους, γραμμένα απλά στα ελληνικά.',
  heroLead: 'Μπήκες. Εδώ είναι όλα ξεκλείδωτα: ρομπότ με ESP32, κατασκευές με Raspberry Pi και labs ασφάλειας, βήμα βήμα και με απλά λόγια.',
  folders: 'Ενότητες',
  newest: 'Τα πιο καινούρια',
  allOf: (n: number) => `Δες και τα ${n} άρθρα`,
  home: 'Αρχική',
  all: 'Όλα',
  allTitle: 'Όλα τα άρθρα',
  allLead: 'Ό,τι έχω γράψει, από το πιο καινούριο ως το πιο παλιό.',
  topics: 'Θέματα',
  topicsLead: 'Διάλεξε πλακέτα, εργαλείο ή πλατφόρμα.',
  topicLead: 'Άρθρα για το θέμα',
  search: 'Αναζήτηση',
  searchHint: 'ψάξε κάτι ή γράψε help',
  searchLead: 'Ψάχνει σε όλα τα άρθρα, και χωρίς τόνους.',
  searchKeys: '↑ ↓ για κίνηση, Enter για άνοιγμα, Esc για κλείσιμο',
  searchEmpty: 'Δεν βρέθηκε κάτι. Δοκίμασε λιγότερες ή πιο σύντομες λέξεις.',
  searchError: 'Η αναζήτηση δεν φόρτωσε. Έλεγξε τη σύνδεση και δοκίμασε ξανά.',
  searchOff: 'Η αναζήτηση χρειάζεται JavaScript.',
  skip: 'Μετάβαση στο περιεχόμενο',
  menu: 'Μενού',
  close: 'Κλείσιμο',
  toLight: 'Φωτεινή όψη: σχηματικό',
  toDark: 'Σκούρα όψη: πλακέτα',
  switchLanguage: 'Read this in English',
  otherHome: 'English home page',
  contents: 'Σε αυτή τη σελίδα',
  copy: 'Αντιγραφή',
  copied: 'Αντιγράφηκε',
  copyManual: 'Πάτα Ctrl+C',
  zoom: 'Μεγέθυνση εικόνας',
  section: 'Ενότητα',
  date: 'Ημερομηνία',
  reading: 'Διάβασμα',
  platform: 'Πλατφόρμα',
  categories: 'Κατηγορίες',
  tools: 'Εργαλεία',
  previous: 'Προηγούμενο',
  next: 'Επόμενο',
  open: 'Άνοιξε τον οδηγό',
  robotLead: 'Ένα τετράτροχο ρομπότ με κάμερα, που το οδηγείς από τον browser του κινητού. Στον οδηγό το διάγραμμα ζουμάρει και κάθε καλώδιο φωτίζεται από άκρη σε άκρη.',
  robotFacts: ['36 συνδέσεις σε πίνακα', '7 αρχεία κώδικα με εξήγηση', 'έτοιμο firmware για λήψη'],
  featuredTitle: 'Οδηγοί με εικόνες',
  noCookies: 'Χωρίς cookies, χωρίς διαφημίσεις.',
  source: 'Κώδικας στο GitHub',
  oldNote: (year: number) => `Γράφτηκε το ${year}: εκδόσεις και μενού μπορεί να έχουν αλλάξει.`,
  labNote: (platform: string) => `Δοκίμασέ τα μόνο στις μηχανές εξάσκησης του ${platform}, ποτέ σε ξένο σύστημα.`,
  ownLabNote: (platform: string) => `Δοκίμασέ τα μόνο στο δικό σου αντίγραφο του ${platform}, ποτέ σε ξένο site.`,
  partialNote: 'Σύντομες σημειώσεις: δεν καλύπτουν ολόκληρη την άσκηση.',
  minutes: (n: number) => (n === 1 ? '1 λεπτό' : `${n} λεπτά`),
  articles: (n: number) => (n === 1 ? '1 άρθρο' : `${n} άρθρα`),
};

const en: typeof el = {
  locale: 'en-GB',
  tagline: 'Hardware, Linux and security, step by step',
  description: 'ESP32 and Raspberry Pi builds, step-by-step guides and security labs for beginners, written in plain words.',
  heroLead: 'You are in. Everything here is unlocked: robots with an ESP32, Raspberry Pi builds and security labs, step by step and in plain words.',
  folders: 'Sections',
  newest: 'Newest',
  allOf: (n: number) => `See all ${n} articles`,
  home: 'Home',
  all: 'All',
  allTitle: 'All articles',
  allLead: 'Everything I have written, newest first.',
  topics: 'Topics',
  topicsLead: 'Pick a board, a tool or a platform.',
  topicLead: 'Articles about',
  search: 'Search',
  searchHint: 'search, or type help',
  searchLead: 'Looks through every article.',
  searchKeys: '↑ ↓ to move, Enter to open, Esc to close',
  searchEmpty: 'Nothing found. Try fewer or shorter words.',
  searchError: 'Search did not load. Check your connection and try again.',
  searchOff: 'Search needs JavaScript.',
  skip: 'Skip to content',
  menu: 'Menu',
  close: 'Close',
  toLight: 'Light view: schematic',
  toDark: 'Dark view: board',
  switchLanguage: 'Διάβασέ το στα ελληνικά',
  otherHome: 'Ελληνική αρχική',
  contents: 'On this page',
  copy: 'Copy',
  copied: 'Copied',
  copyManual: 'Press Ctrl+C',
  zoom: 'Enlarge picture',
  section: 'Section',
  date: 'Date',
  reading: 'Reading time',
  platform: 'Platform',
  categories: 'Categories',
  tools: 'Tools',
  previous: 'Previous',
  next: 'Next',
  open: 'Open the guide',
  robotLead: 'A four-wheeled robot with a camera that you drive from your phone’s browser. In the guide the diagram zooms, and every wire lights up from end to end.',
  robotFacts: ['36 connections in a table', '7 source files explained', 'firmware ready to download'],
  featuredTitle: 'Guides with pictures',
  noCookies: 'No cookies, no ads.',
  source: 'Source on GitHub',
  oldNote: (year: number) => `Written in ${year}: versions and menus may have changed.`,
  labNote: (platform: string) => `Only try this on the ${platform} practice machines, never on someone else’s system.`,
  ownLabNote: (platform: string) => `Only try this on your own copy of ${platform}, never on someone else’s site.`,
  partialNote: 'Short notes: they do not cover the whole exercise.',
  minutes: (n: number) => (n === 1 ? '1 minute' : `${n} minutes`),
  articles: (n: number) => (n === 1 ? '1 article' : `${n} articles`),
};

export const text = { el, en };
export type Text = typeof el;
