import type { AppPageLocale } from "../types";

const locale: AppPageLocale = {
  description:
    "Crea video promozionali e screenshot per App Store direttamente nel browser. 8 design di film brevi, 13 set di screenshot, 14 misure di esportazione esatte e nessun caricamento.",
  longDescription:
    "Promo Studio crea video promozionali e screenshot per app store nel browser, senza installare nulla. Si parte da un modello, non da una linea di tempo vuota: otto design di film brevi, ciascuno in verticale e in orizzontale, e tredici set di screenshot per App Store e Google Play, con layout, didascalie e ritmo del montaggio già impostati. Le misure degli store sono coperte esattamente — iPhone da 6,1\" a 6,9\", i due formati iPad, telefoni Android, tablet, TV e orologi — e un progetto contiene insieme la serie iOS e quella Google Play, così la stessa lavorata arriva ai due store. Il film si esporta in MP4 (H.264), MP4 H.265, MOV, MKV o WebM; il set di screenshot come zip di PNG, un file per pagina. Niente filigrane. Per modificare non serve un account e i tuoi progetti restano nel tuo browser: editor, rendering ed esportazione girano sulla tua macchina e il servizio non carica nulla, quindi non conserva copie. L'accesso serve solo per esportare, perché il file finito appartiene all'account che l'ha creato. Il piano gratuito dà un'esportazione al giorno nel fuso del tuo browser; Pro Mensile e Pro Annuale tolgono il limite per la durata dell'abbonamento, Pro Lifetime è un pagamento una tantum che non scade. Modelli, modifica e anteprime restano gratuiti in ogni caso.",
  features: {
    "promo-film-templates": {
      title: "Modelli di film promozionali",
      description:
        "Otto design di film brevi, ciascuno in verticale e in orizzontale. Layout, stile delle didascalie e ritmo del montaggio sono già impostati: metti dentro le tue inquadrature e riscrivi le parole.",
    },
    "app-store-screenshots": {
      title: "Set di screenshot per App Store",
      description:
        "Tredici set di screenshot per App Store e Google Play. Scegli un set, inserisci le schermate nelle cornici del telefono, poi regola titolo, colori e sfondo.",
    },
    "exact-export-sizes": {
      title: "Misure esatte per gli store",
      description:
        'Tutte le misure sono coperte: iPhone da 6,1" a 6,9", i due formati iPad, telefoni Android, tablet, TV e orologi. Un progetto contiene entrambe le serie, così la stessa lavorata arriva ai due store.',
    },
    "device-mockups": {
      title: "Cornici di dispositivo",
      description:
        "Dieci cornici in cui mettere i tuoi screenshot, con varianti senza bordo e completamente senza cornice. Cambi cornice senza perdere l'impianto che hai già costruito.",
    },
    "brand-and-copy": {
      title: "Brand e testi",
      description:
        "Sedici caratteri, i tuoi colori e didascalie che puoi risistemare nel tempo. La musica dei modelli è già licenziata, così nel film non finisce mai una canzone che non hai il diritto di usare.",
    },
    "local-first": {
      title: "Tutto resta sul tuo dispositivo",
      description:
        "L'editor, il rendering e l'esportazione girano nel tuo browser. Le tue immagini, i video e la musica vengono letti dal tuo dispositivo e il file finito viene scritto indietro sul tuo dispositivo.",
    },
  },
  faqs: [
    {
      question: "Devo creare un account per esportare?",
      answer:
        "No per modificare. Puoi aprire un modello e lavorarci quanto vuoi. L'esportazione richiede invece un accesso, perché il film finito appartiene all'account con cui è stato creato. Basta accedere con Google.",
    },
    {
      question: "In quali formati posso esportare?",
      answer:
        "I film escono in MP4 (H.264), MP4 H.265, MOV, MKV o WebM. MP4 è il formato predefinito, perché social, client di posta e presentazioni lo accettano così com'è. Un set di screenshot si esporta come uno zip di PNG, un file per pagina.",
    },
    {
      question: "I miei file vengono caricati da qualche parte?",
      answer:
        "No. Non esiste un punto di caricamento per i tuoi lavori, quindi sul server non c'è nessuna copia. I tuoi progetti vivono nel tuo browser, e questo significa che non ti seguono su un altro dispositivo.",
    },
    {
      question: "Quante esportazioni ho nel piano gratuito?",
      answer:
        "Una al giorno, contata nel fuso orario del tuo browser. Pro Mensile e Pro Annuale tolgono il limite per la durata dell'abbonamento, Pro Lifetime è un pagamento una tantum che non scade. Modelli, modifica e anteprime restano gratuiti in ogni caso.",
    },
    {
      question: "C'è una filigrana su quello che esporto?",
      answer:
        "No. Nulla viene stampato sul film o sugli screenshot. Il file che scarichi contiene solo quello che ci hai messo dentro: niente filigrane da ritagliare e niente badge dell'account nell'angolo.",
    },
    {
      question: "Serve saper montare un video?",
      answer:
        "No. Un modello contiene già layout, stile delle didascalie e tempi, quindi non devi costruire niente da zero. Se non hai mai fatto un video promozionale, parti da uno dei design già pronti e cambia testi e inquadrature.",
    },
  ],
};

export default locale;
