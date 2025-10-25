// PhotoFrame Screensaver Card for Home Assistant
// Version 1.0.2 - No external imports
// Uses Home Assistant's built-in LitElement

console.info(
  '%c  PHOTOFRAME-SCREENSAVER-CARD  \n%c  Version 1.0.2    ',
  'color: orange; font-weight: bold; background: black',
  'color: white; font-weight: bold; background: dimgray',
);

// Registra card nel picker
window.customCards = window.customCards || [];
window.customCards.push({
  type: 'photoframe-screensaver-card',
  name: 'PhotoFrame Screensaver Card',
  description: 'Slideshow card che diventa screensaver fullscreen quando inattivo',
  preview: true,
});

class PhotoFrameScreensaverCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._photos = [];
    this._currentIndex = 0;
    this._isPlaying = true;
    this._isFullscreen = false;
    this._isLoading = true;
    this._lastActivityTime = Date.now();
    this._userHasInteracted = false;
    this._fullscreenBlocked = false;
  }

  setConfig(config) {
    if (!config.addon_url) {
      throw new Error('Configurazione richiesta: addon_url');
    }

    this.config = {
      addon_url: config.addon_url,
      idle_timeout: config.idle_timeout || 30,
      slideshow_interval: config.slideshow_interval || 15,
      transition_effect: config.transition_effect || 'fade',
      show_controls: config.show_controls !== false,
      card_height: config.card_height || 400,
      ...config,
    };

    this._fetchPhotos();
  }

  connectedCallback() {
    this._render();
    this._startIdleDetection();
    
    // Track user interaction for fullscreen API
    const markInteraction = () => {
      this._userHasInteracted = true;
      this._fullscreenBlocked = false;
      this._render();
    };
    ['click', 'touchstart', 'keydown'].forEach(
      event => document.addEventListener(event, markInteraction, { once: true })
    );
    
    // Listen fullscreen changes
    document.addEventListener('fullscreenchange', () => {
      this._isFullscreen = !!document.fullscreenElement;
      this._render();
    });
  }

  disconnectedCallback() {
    this._stopIdleDetection();
    this._stopSlideshow();
  }

  async _fetchPhotos() {
    try {
      this._isLoading = true;
      this._render();
      
      const response = await fetch(`${this.config.addon_url}/api/photos`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const photos = await response.json();
      
      this._photos = photos
        .filter(p => !p.filepath?.includes('/trash/'))
        .map(p => ({
          ...p,
          url: `${this.config.addon_url}/uploads/${p.filename}`,
        }));
      
      this._isLoading = false;
      this._render();
      
      // Start slideshow AFTER photos are loaded
      this._startSlideshow();
    } catch (error) {
      console.error('[PhotoFrame Card] Error fetching photos:', error);
      this._isLoading = false;
      this._photos = [];
      this._render();
    }
  }

  _startSlideshow() {
    if (this._slideshowInterval) {
      clearInterval(this._slideshowInterval);
    }

    if (this._isPlaying && this._photos.length > 0) {
      this._slideshowInterval = setInterval(() => {
        this._nextPhoto();
      }, this.config.slideshow_interval * 1000);
    }
  }

  _stopSlideshow() {
    if (this._slideshowInterval) {
      clearInterval(this._slideshowInterval);
      this._slideshowInterval = null;
    }
  }

  _nextPhoto() {
    if (this._photos.length === 0) return;
    this._currentIndex = (this._currentIndex + 1) % this._photos.length;
    this._render();
  }

  _prevPhoto() {
    if (this._photos.length === 0) return;
    this._currentIndex = (this._currentIndex - 1 + this._photos.length) % this._photos.length;
    this._render();
  }

  _togglePlay() {
    this._isPlaying = !this._isPlaying;
    if (this._isPlaying) {
      this._startSlideshow();
    } else {
      this._stopSlideshow();
    }
    this._render();
  }

  _startIdleDetection() {
    const resetTimer = () => {
      this._lastActivityTime = Date.now();
      if (this._isFullscreen) {
        this._exitFullscreen();
      }
    };

    ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart'].forEach(
      event => document.addEventListener(event, resetTimer)
    );

    this._idleCheckInterval = setInterval(() => {
      const now = Date.now();
      const idleTime = (now - this._lastActivityTime) / 1000;

      if (idleTime > this.config.idle_timeout && !this._isFullscreen && this._photos.length > 0) {
        this._enterFullscreen();
      }
    }, 1000);
  }

  _stopIdleDetection() {
    if (this._idleCheckInterval) {
      clearInterval(this._idleCheckInterval);
      this._idleCheckInterval = null;
    }
  }

  async _enterFullscreen() {
    if (!this._userHasInteracted) {
      this._fullscreenBlocked = true;
      this._render();
      return;
    }

    try {
      const elem = this.shadowRoot.querySelector('.screensaver-container');
      if (elem && elem.requestFullscreen) {
        await elem.requestFullscreen();
        this._isFullscreen = true;
        this._fullscreenBlocked = false;
        this._render();
      }
    } catch (err) {
      console.error('[PhotoFrame Card] Fullscreen error:', err);
      this._fullscreenBlocked = true;
      this._render();
    }
  }

  _exitFullscreen() {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    }
    this._isFullscreen = false;
    this._render();
  }

  _render() {
    const currentPhoto = this._photos[this._currentIndex];
    
    let content = '';
    
    if (this._isLoading) {
      content = `
        <div class="loading">
          <div style="font-size: 48px;">⏳</div>
          <div style="margin-top: 20px; font-size: 18px;">Caricamento foto...</div>
        </div>
      `;
    } else if (this._photos.length === 0) {
      content = `
        <div class="no-photos">
          <div style="font-size: 64px;">📸</div>
          <div style="margin-top: 20px; font-size: 20px; font-weight: bold;">
            Nessuna foto disponibile
          </div>
          <div class="hint">
            Carica alcune foto nell'add-on PhotoFrame<br>
            e ricarica questa pagina
          </div>
        </div>
      `;
    } else {
      content = `
        <div class="photo-viewer ${this._isFullscreen ? 'fullscreen' : ''}">
          ${currentPhoto ? `
            <img
              src="${currentPhoto.url}"
              alt="${currentPhoto.filename}"
              class="photo ${this.config.transition_effect}"
              key="${this._currentIndex}"
            />
          ` : ''}
        </div>

        ${this._fullscreenBlocked ? `
          <div class="fullscreen-warning">
            ⚠️ Click anywhere per abilitare screensaver automatico
          </div>
        ` : ''}

        ${this.config.show_controls && !this._isFullscreen ? `
          <div class="controls">
            <button class="btn-prev" title="Foto precedente">⏮️</button>
            <button class="btn-play" title="${this._isPlaying ? 'Pausa' : 'Play'}">
              ${this._isPlaying ? '⏸️' : '▶️'}
            </button>
            <button class="btn-next" title="Prossima foto">⏭️</button>
            <button class="btn-fullscreen" title="Screensaver">🖼️</button>
          </div>
        ` : ''}

        ${this._isFullscreen ? `
          <div class="fullscreen-hint">
            Premi ESC o muovi il mouse per uscire
          </div>
        ` : ''}
      `;
    }

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          position: relative;
        }

        .screensaver-container {
          position: relative;
          width: 100%;
          height: ${this.config.card_height}px;
          background: #000;
          border-radius: 12px;
          overflow: hidden;
        }

        .photo-viewer {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #000;
        }

        .photo-viewer.fullscreen {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 9999;
          height: 100vh;
        }

        .photo {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
          animation-duration: 0.7s;
          animation-timing-function: ease-in-out;
        }

        .photo.fade {
          animation-name: fadeIn;
        }

        .photo.slideLeft {
          animation-name: slideLeft;
        }

        .photo.slideRight {
          animation-name: slideRight;
        }

        .photo.zoomIn {
          animation-name: zoomIn;
        }

        .photo.kenBurns {
          animation: kenBurns 15s ease-in-out infinite alternate;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slideLeft {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }

        @keyframes slideRight {
          from { transform: translateX(-100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }

        @keyframes zoomIn {
          from { transform: scale(0.5); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }

        @keyframes kenBurns {
          0% { transform: scale(1) translate(0, 0); }
          100% { transform: scale(1.1) translate(-5%, -5%); }
        }

        .controls {
          position: absolute;
          bottom: 20px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          gap: 10px;
          background: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(10px);
          padding: 12px 20px;
          border-radius: 50px;
          z-index: 10;
        }

        .controls button {
          background: none;
          border: none;
          color: white;
          font-size: 24px;
          cursor: pointer;
          padding: 8px 12px;
          border-radius: 8px;
          transition: background 0.2s;
        }

        .controls button:hover {
          background: rgba(255, 255, 255, 0.2);
        }

        .fullscreen-hint {
          position: absolute;
          bottom: 20px;
          left: 50%;
          transform: translateX(-50%);
          color: white;
          background: rgba(0, 0, 0, 0.7);
          padding: 10px 20px;
          border-radius: 20px;
          font-size: 14px;
          z-index: 10;
        }

        .fullscreen-warning {
          position: absolute;
          top: 20px;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(0, 0, 0, 0.8);
          color: white;
          padding: 15px 30px;
          border-radius: 10px;
          font-size: 18px;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 0.7;
          }
          50% {
            opacity: 1;
          }
        }

        .loading,
        .no-photos {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 300px;
          padding: 20px;
          text-align: center;
          color: white;
        }

        .hint {
          margin-top: 15px;
          font-size: 13px;
          opacity: 0.7;
          line-height: 1.5;
        }
      </style>
      <div class="screensaver-container">
        ${content}
      </div>
    `;

    // Attach event listeners
    const btnPrev = this.shadowRoot.querySelector('.btn-prev');
    const btnPlay = this.shadowRoot.querySelector('.btn-play');
    const btnNext = this.shadowRoot.querySelector('.btn-next');
    const btnFullscreen = this.shadowRoot.querySelector('.btn-fullscreen');

    if (btnPrev) btnPrev.addEventListener('click', () => this._prevPhoto());
    if (btnPlay) btnPlay.addEventListener('click', () => this._togglePlay());
    if (btnNext) btnNext.addEventListener('click', () => this._nextPhoto());
    if (btnFullscreen) btnFullscreen.addEventListener('click', () => this._enterFullscreen());
  }

  getCardSize() {
    return 5;
  }
}

customElements.define('photoframe-screensaver-card', PhotoFrameScreensaverCard);
window.PhotoFrameScreensaverCard = PhotoFrameScreensaverCard;
