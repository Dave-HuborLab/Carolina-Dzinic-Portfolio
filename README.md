# Carolina Dzinic — Portfolio

Portfolio di Carolina Dzinic, graphic designer. È un sito statico a pagina singola in HTML, CSS e JavaScript, senza framework e senza fase di build, pubblicato con GitHub Pages.

**Sito online:** https://dave-huborlab.github.io/Carolina-Dzinic-Portfolio/

## Struttura

```
index.html            contenuti: hero, valori, lavori, chi sono, contatti
styles.css            stile (colori e font in :root, sezioni numerate)
main.js               animazioni (GSAP + ScrollTrigger), smooth scroll (Lenis), cursore, lightbox
assets/
  favicon.svg
  og-image.jpg        anteprima 1200×630 per social e chat
  img/about/          ritratto
  img/works/          immagini dei progetti (.webp, ognuna anche in versione -1000 per i telefoni)
  vendor/             copie locali di GSAP 3.15, ScrollTrigger e Lenis 1.3
.nojekyll             serve i file così come sono su GitHub Pages
```

## Pubblicare su GitHub Pages

1. Su GitHub apri **Settings → Pages**.
2. In **Build and deployment → Source** scegli **Deploy from a branch**.
3. Seleziona il branch `main` e la cartella `/ (root)`, poi **Save**.
4. Dopo un minuto il sito è online su https://dave-huborlab.github.io/Carolina-Dzinic-Portfolio/

Ogni modifica su `main` viene ripubblicata in automatico: il progresso si vede nella scheda **Actions** della repo.

## Vederlo in locale

Serve un piccolo server, perché `main.js` è un modulo ES:

```bash
python3 -m http.server 8000
# poi apri http://localhost:8000
```

## Come modificare i contenuti

In `index.html` i punti da personalizzare sono segnati da commenti in maiuscolo: `NOME`, `IMMAGINE PRINCIPALE`, `FOTO PERSONALE`, `EMAIL`, `SOCIAL`.

- **Testi e progetti:** in `index.html` ogni progetto è un blocco `<article class="work">`. Per aggiungerne uno, duplica un blocco e cambia testi e immagini.
- **Sfondo:** crema con l'ombra delle foglie della copertina del PDF (`assets/img/sfondo-crema.webp`). Il colore crema è `--bg` in `styles.css`.
- **Colore d'accento di ogni progetto:** l'attributo `data-accent` dell'`<article>` (numeri, step, dettagli) cambia quando il progetto è sullo schermo.
- **Immagini dei progetti:** sono mostrate sempre intere, una sotto l'altra, mai più alte dello schermo.
- **Immagini:** mettile in `assets/img/works/` in `.webp` larghe circa 2000px, più una copia larga 1000px con `-1000` nel nome (per i telefoni). Poi aggiorna `src`, `srcset`, `alt`, `width` e `height`.
- **Social:** sostituisci gli `href` di Instagram, Behance e LinkedIn nella sezione Contatti.
- **Livello degli strumenti:** l'attributo `data-level` (da 0 a 100) di ogni `.tool`.

## Font calligrafico (Islandia)

Le scritte corsive usano **Islandia** di Motokiwo. Il file del font non è nel
repository: la versione demo di Dafont è solo per uso personale e la licenza ne
vieta la ridistribuzione, quindi non si può pubblicare qui.

Per attivarlo:

1. acquista la licenza commerciale (link nel file della demo:
   <https://creativemarket.com/Motokiwo>);
2. carica il file in `assets/fonts/` con il nome `Islandia.woff2` (oppure
   `Islandia.ttf`).

Il CSS lo usa subito, senza altre modifiche. Finché il file manca, il sito mostra
il fallback Google **Pinyon Script**. Se il font è installato sul computer, il
browser lo usa già, anche senza file nel repository.

## Accessibilità e prestazioni

- Con `prefers-reduced-motion` attivo il sito disattiva loader, smooth scroll e animazioni.
- Senza JavaScript tutto il contenuto resta visibile. Se gli script non partono entro 6 secondi, o un'animazione non parte, gli elementi vengono mostrati comunque.
- Le immagini usano `loading="lazy"` e dimensioni esplicite.
- Le librerie sono servite in locale, senza CDN.
- La navigazione da tastiera ha focus visibile e un link "Vai al contenuto".
- Le immagini si ingrandiscono in un `<dialog>` che si chiude con Esc.
