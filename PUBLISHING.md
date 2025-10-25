# 🚀 Guida Pubblicazione su GitHub e HACS

Segui questi passi per pubblicare la card su GitHub e renderla disponibile su HACS (Home Assistant Community Store).

---

## 📋 CHECKLIST PRE-PUBBLICAZIONE

✅ Tutti i file sono pronti nella directory `photoframe-screensaver-card/`:
- `dist/photoframe-screensaver-card.js` - File principale card
- `hacs.json` - Metadata HACS
- `info.md` - Descrizione per HACS
- `README.md` - Documentazione completa
- `LICENSE` - Licenza MIT
- `.gitignore` - File da ignorare
- `example-config.yaml` - Esempi configurazione

---

## 🐙 PASSO 1: Crea Repository GitHub

### 1.1 Crea Nuovo Repository

1. Vai su [GitHub.com](https://github.com)
2. Clicca **+** → **New repository**
3. **Nome repository**: `photoframe-screensaver-card` (esattamente questo nome!)
4. **Descrizione**: `Custom Lovelace card for Home Assistant - Photo slideshow with auto screensaver`
5. **Visibilità**: **Public** (richiesto per HACS)
6. **NON** inizializzare con README/License/gitignore (li abbiamo già)
7. Clicca **Create repository**

### 1.2 Carica File su GitHub

**Opzione A: GitHub Web (Facile)**

1. Nel repository appena creato, clicca **uploading an existing file**
2. Trascina TUTTI i file dalla directory `photoframe-screensaver-card/`
3. Commit message: `Initial release v1.0.0`
4. Clicca **Commit changes**

**Opzione B: Git CLI (Avanzato)**

```bash
cd photoframe-screensaver-card
git init
git add .
git commit -m "Initial release v1.0.0"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/photoframe-screensaver-card.git
git push -u origin main
```

---

## 🏷️ PASSO 2: Crea Prima Release

### 2.1 Crea Tag e Release

1. Nel tuo repository GitHub, vai su **Releases**
2. Clicca **Create a new release**
3. Compila:
   - **Tag version**: `v1.0.0`
   - **Release title**: `v1.0.0 - Initial Release`
   - **Description**:
     ```markdown
     ## ✨ First Release!
     
     PhotoFrame Screensaver Card is now available for Home Assistant!
     
     ### Features
     - 📸 Photo slideshow widget mode
     - 💤 Auto-screensaver with idle detection
     - 🎬 5 transition effects (fade, slideLeft, slideRight, zoomIn, kenBurns)
     - 🎮 Playback controls (play/pause, prev/next)
     - 🔗 PhotoFrame add-on integration
     - ⚙️ Fully configurable
     
     ### Installation
     See [README](https://github.com/YOUR_USERNAME/photoframe-screensaver-card) for installation instructions.
     
     ### Requirements
     - Home Assistant 2024.1.0+
     - PhotoFrame add-on running
     ```
4. Clicca **Publish release**

---

## 🎯 PASSO 3: Aggiungi a HACS (Default Repository)

### 3.1 Opzione 1: Repository Personalizzato (Immediato)

**Gli utenti possono aggiungere SUBITO la tua card:**

1. In Home Assistant → **HACS** → **Frontend**
2. Clicca **⋮ Menu** → **Custom repositories**
3. Aggiungi:
   - **URL**: `https://github.com/YOUR_USERNAME/photoframe-screensaver-card`
   - **Category**: **Lovelace**
4. Clicca **Add**
5. Cerca **"PhotoFrame Screensaver Card"**
6. Clicca **Download**

### 3.2 Opzione 2: HACS Default (Ufficiale - Richiede Approvazione)

**Per far apparire la card nel catalogo HACS ufficiale:**

1. Vai su: https://github.com/hacs/default
2. Clicca **Fork** (crea tua copia)
3. Nel tuo fork, modifica `data/plugins.json`
4. Aggiungi la tua card (in ordine alfabetico):
   ```json
   {
     "photoframe-screensaver-card": {
       "name": "PhotoFrame Screensaver Card",
       "description": "Photo slideshow with auto screensaver for Home Assistant"
     }
   }
   ```
5. Crea **Pull Request** verso HACS/default
6. Attendi approvazione dei maintainer (può richiedere giorni/settimane)

**📝 Nota**: L'opzione 1 funziona SUBITO, l'opzione 2 è solo per catalogo ufficiale.

---

## 📸 PASSO 4: Aggiungi Screenshots (Opzionale ma Consigliato)

1. Crea cartella `screenshots/` nel repository
2. Aggiungi:
   - `widget-mode.png` - Screenshot modalità widget
   - `screensaver-mode.png` - Screenshot fullscreen
   - `controls.png` - Screenshot controlli
3. Aggiorna README.md con path corretti immagini
4. Commit e push

---

## 🔄 PASSO 5: Aggiornamenti Futuri

### Rilasciare una Nuova Versione

1. Modifica il codice in `dist/photoframe-screensaver-card.js`
2. Aggiorna versione nel file (riga 2):
   ```javascript
   // Version 1.1.0
   ```
3. Commit e push su GitHub
4. Crea nuova release:
   - Tag: `v1.1.0`
   - Descrizione changelog
5. Gli utenti HACS riceveranno notifica aggiornamento!

---

## ✅ VERIFICA FINALE

Testa che tutto funzioni:

1. ✅ Repository GitHub pubblico creato
2. ✅ File nella cartella `dist/` presente
3. ✅ Release v1.0.0 pubblicata
4. ✅ `hacs.json` presente nella root
5. ✅ README completo con istruzioni
6. ✅ Installabile da HACS custom repository

---

## 🆘 Problemi Comuni

### HACS non trova il repository
- Verifica che sia **pubblico**
- Controlla che `hacs.json` sia nella root
- Aspetta 5-10 minuti (cache HACS)

### File non trovato dopo installazione
- Verifica che il file sia in `dist/photoframe-screensaver-card.js`
- Nome file DEVE matchare nome repository
- Controlla che `hacs.json` abbia `content_in_root: false`

### Aggiornamenti non compaiono
- Crea sempre una **GitHub release** con tag
- HACS controlla solo le release, non i commit

---

## 📚 Risorse Utili

- **HACS Documentation**: https://hacs.xyz/docs/publish/plugin/
- **Custom Cards Examples**: https://github.com/custom-cards
- **HA Community Forum**: https://community.home-assistant.io/

---

## 🎉 Fatto!

La tua card è ora disponibile per tutta la community Home Assistant!

**Prossimi passi consigliati:**
1. 📢 Condividi su Home Assistant Community Forum
2. 📱 Condividi su Reddit r/homeassistant
3. 🐦 Tweet con #HomeAssistant
4. ⭐ Chiedi agli utenti di stellare il repo!

---

**Buona pubblicazione! 🚀**
