# Carolina Dzinic — Portfolio

Portfolio di Carolina Dzinic, graphic designer. È un sito statico a pagina singola in HTML, CSS e JavaScript, senza framework e senza fase di build, pensato per GitHub Pages.

## Struttura

```
index.html            contenuti: hero, valori, lavori, chi sono, contatti
styles.css            stile (colori e font in :root, sezioni numerate)
main.js               animazioni (GSAP + ScrollTrigger), smooth scroll (Lenis), cursore, lightbox
assets/
  favicon.svg
  img/about/          ritratto
  img/works/          immagini dei progetti (.webp)
  vendor/             copie locali di GSAP 3.15, ScrollTrigger e Lenis 1.3
.nojekyll             serve i file così come sono su GitHub Pages
```

## Pubblicare su GitHub Pages

1. Su GitHub apri **Settings → Pages**.
2. In **Build and deployment → Source** scegli **Deploy from a branch**.
3. Seleziona il branch `main` e la cartella `/ (root)`, poi **Save**.
4. Dopo un minuto il sito è online su `https://<utente>.github.io/Carolina-Dzinic-Portfolio/`.

## Vederlo in locale

Serve un piccolo server, perché `main.js` è un modulo ES:

```bash
python3 -m http.server 8000
# poi apri http://localhost:8000
```

## Come modificare i contenuti

Nel codice, i punti da personalizzare sono segnati da commenti in maiuscolo (`SOSTITUISCI`, `EMAIL`, `SOCIAL`…).

- **Testi e progetti:** in `index.html` ogni progetto è un blocco `<article class="work">`. Per aggiungerne uno, duplica un blocco e cambia testi e immagini.
- **Colori di ogni progetto:** gli attributi `data-bg`, `data-fg` e `data-accent` dell'`<article>` decidono i colori che il sito assume quando il progetto è sullo schermo.
- **Immagini:** mettile in `assets/img/works/`, preferibilmente in `.webp` larghe circa 2000px, e aggiorna `src`, `alt`, `width` e `height`.
- **Social:** sostituisci gli `href` di Instagram, Behance e LinkedIn nella sezione Contatti.
- **Livello degli strumenti:** l'attributo `data-level` (da 0 a 100) di ogni `.tool`.

## Accessibilità e prestazioni

- Con `prefers-reduced-motion` attivo il sito disattiva loader, smooth scroll e animazioni.
- Senza JavaScript tutto il contenuto resta visibile.
- Le immagini usano `loading="lazy"` e dimensioni esplicite.
- Le librerie sono servite in locale, senza CDN.
- La navigazione da tastiera ha focus visibile e un link "Vai al contenuto".
- Le immagini si ingrandiscono in un `<dialog>` che si chiude con Esc.
