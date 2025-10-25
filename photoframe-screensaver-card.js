// PhotoFrame Screensaver Card for Home Assistant
// Version 1.0.0
// Standalone JavaScript - no build step required

// Import Lit from CDN (already loaded by Home Assistant)
const LitElement = customElements.get('ha-card').constructor.prototype.__proto__.constructor;
const { html, css } = await import('https://unpkg.com/lit@3.1.0/index.js?module');

console.info(
  '%c  PHOTOFRAME-SCREENSAVER-CARD  \n%c  Version 1.0.0    ',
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

class PhotoFrameScreensaverCard extends LitElement {
  static get properties() {
    return {
      hass: { type: Object },
      config: { type: Object },
      _photos: { type: Array },
      _currentIndex: { type: Number },
      _isPlaying: { type: Boolean },
      _isFullscreen: { type: Boolean },
      _isLoading: { type: Boolean },
    };
  }

  constructor() {
    super();
    this._photos = [];
    this._currentIndex = 0;
    this._isPlaying = true;
    this._isFullscreen = false;
    this._isLoading = true;
    this._lastActivityTime = Date.now();
    this._userHasInteracted = false; // Track user gesture for fullscreen API
    this._fullscreenBlocked = false; // Show warning if browser blocks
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
    super.connectedCallback();
    this._startIdleDetection();
    this._startSlideshow();
    
    // Track user interaction for fullscreen API (browsers require gesture)
    const markInteraction = () => {
      this._userHasInteracted = true;
      this._fullscreenBlocked = false;
      this.requestUpdate();
    };
    ['click', 'touchstart', 'keydown'].forEach(
      event => document.addEventListener(event, markInteraction, { once: true })
    );
    
    // Listen fullscreen changes
    document.addEventListener('fullscreenchange', () => {
      this._isFullscreen = !!document.fullscreenElement;
      this.requestUpdate();
    });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._stopIdleDetection();
    this._stopSlideshow();
  }

  async _fetchPhotos() {
    try {
      this._isLoading = true;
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
      this.requestUpdate();
      
      // FIX: Start slideshow AFTER photos are loaded
      this._startSlideshow();
    } catch (error) {
      console.error('[PhotoFrame Card] Error fetching photos:', error);
      this._isLoading = false;
      this._photos = [];
      this.requestUpdate();
    }
  }

  _startSlideshow() {
    if (this._slideshowTimer) {
      clearInterval(this._slideshowTimer);
    }

    if (this._isPlaying && this._photos.length > 0) {
      this._slideshowTimer = setInterval(() => {
        this._nextPhoto();
      }, this.config.slideshow_interval * 1000);
    }
  }

  _stopSlideshow() {
    if (this._slideshowTimer) {
      clearInterval(this._slideshowTimer);
      this._slideshowTimer = null;
    }
  }

  _nextPhoto() {
    if (this._photos.length === 0) return;
    this._currentIndex = (this._currentIndex + 1) % this._photos.length;
    this.requestUpdate();
  }

  _previousPhoto() {
    if (this._photos.length === 0) return;
    this._currentIndex =
      (this._currentIndex - 1 + this._photos.length) % this._photos.length;
    this.requestUpdate();
  }

  _togglePlayPause() {
    this._isPlaying = !this._isPlaying;
    if (this._isPlaying) {
      this._startSlideshow();
    } else {
      this._stopSlideshow();
    }
    this.requestUpdate();
  }

  // ========== IDLE DETECTION & FULLSCREEN ==========

  _startIdleDetection() {
    this._onActivity = this._onActivity.bind(this);
    
    ['mousemove', 'mousedown', 'keypress', 'touchstart', 'scroll'].forEach(
      event => document.addEventListener(event, this._onActivity)
    );

    this._idleTimer = setInterval(() => {
      const idleDuration = (Date.now() - this._lastActivityTime) / 1000;
      
      if (idleDuration >= this.config.idle_timeout && !this._isFullscreen) {
        this._enterFullscreen();
      }
    }, 1000);
  }

  _stopIdleDetection() {
    ['mousemove', 'mousedown', 'keypress', 'touchstart', 'scroll'].forEach(
      event => document.removeEventListener(event, this._onActivity)
    );

    if (this._idleTimer) {
      clearInterval(this._idleTimer);
      this._idleTimer = null;
    }
  }

  _onActivity() {
    this._lastActivityTime = Date.now();
    
    if (this._isFullscreen) {
      this._exitFullscreen();
    }
  }

  async _enterFullscreen() {
    try {
      const container = this.shadowRoot.querySelector('.card-container');
      if (!container || !container.requestFullscreen) {
        console.warn('[PhotoFrame Card] Fullscreen API not supported');
        return;
      }

      // Check if user has interacted (required by most browsers)
      if (!this._userHasInteracted) {
        console.warn('[PhotoFrame Card] Fullscreen requires user gesture - waiting for interaction');
        this._fullscreenBlocked = true;
        this.requestUpdate();
        return;
      }

      await container.requestFullscreen();
      this._isFullscreen = true;
      this._fullscreenBlocked = false;
      
      // Assicura slideshow attivo
      if (!this._isPlaying) {
        this._isPlaying = true;
        this._startSlideshow();
      }
      this.requestUpdate();
    } catch (error) {
      console.error('[PhotoFrame Card] Fullscreen error:', error);
      // Browser likely blocked fullscreen - show hint
      this._fullscreenBlocked = true;
      this.requestUpdate();
    }
  }

  async _exitFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
      this._isFullscreen = false;
      this.requestUpdate();
    } catch (error) {
      console.error('[PhotoFrame Card] Exit fullscreen error:', error);
    }
  }

  // ========== RENDER ==========

  render() {
    if (this._isLoading) {
      return html`
        <ha-card>
          <div class="loading">
            <div>⏳ Caricamento foto dall'add-on PhotoFrame...</div>
          </div>
        </ha-card>
      `;
    }

    if (this._photos.length === 0) {
      return html`
        <ha-card>
          <div class="no-photos">
            <div>📷 Nessuna foto disponibile</div>
            <div class="hint">
              Carica foto nell'add-on PhotoFrame<br />
              URL configurato: ${this.config.addon_url}
            </div>
          </div>
        </ha-card>
      `;
    }

    const currentPhoto = this._photos[this._currentIndex];

    return html`
      <div
        class="card-container ${this._isFullscreen ? 'fullscreen' : ''}"
        @click=${this._isFullscreen ? () => this._exitFullscreen() : null}
        style="--card-height: ${this.config.card_height}px"
      >
        <div class="photo-container">
          <img
            key=${currentPhoto.id}
            src="${currentPhoto.url}"
            alt="${currentPhoto.filename}"
            class="photo ${this.config.transition_effect}"
          />
        </div>

        ${this.config.show_controls && !this._isFullscreen
          ? html`
              <div class="controls">
                <button @click=${() => this._previousPhoto()} class="control-btn">
                  ◀
                </button>
                <button @click=${() => this._togglePlayPause()} class="control-btn">
                  ${this._isPlaying ? '⏸' : '▶'}
                </button>
                <button @click=${() => this._nextPhoto()} class="control-btn">
                  ▶
                </button>
                <span class="photo-counter">
                  ${this._currentIndex + 1} / ${this._photos.length}
                </span>
              </div>
            `
          : ''}

        ${!this._isFullscreen
          ? html`
              <div class="idle-hint">
                💤 ${this.config.idle_timeout}s inattività → Schermo intero
              </div>
              ${this._fullscreenBlocked
                ? html`
                    <div class="fullscreen-warning">
                      ⚠️ Click qui per abilitare screensaver automatico
                    </div>
                  `
                : ''}
            `
          : html`
              <div class="fullscreen-hint">
                👆 Tocca per uscire
              </div>
            `}
      </div>
    `;
  }

  static get styles() {
    return css`
      :host {
        display: block;
      }

      ha-card {
        overflow: hidden;
      }

      .card-container {
        position: relative;
        width: 100%;
        height: var(--card-height, 400px);
        background: #000;
        overflow: hidden;
        border-radius: 8px;
      }

      .card-container.fullscreen {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        z-index: 9999;
        border-radius: 0;
      }

      .photo-container {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .photo {
        max-width: 100%;
        max-height: 100%;
        object-fit: contain;
        animation: fadeIn 0.7s ease-in-out;
      }

      .photo.slideLeft {
        animation: slideLeft 0.7s ease-in-out;
      }

      .photo.slideRight {
        animation: slideRight 0.7s ease-in-out;
      }

      .photo.zoomIn {
        animation: zoomIn 0.7s ease-in-out;
      }

      .photo.kenBurns {
        animation: kenBurns 15s ease-in-out infinite;
      }

      @keyframes fadeIn {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }

      @keyframes slideLeft {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }

      @keyframes slideRight {
        from {
          transform: translateX(-100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }

      @keyframes zoomIn {
        from {
          transform: scale(0.8);
          opacity: 0;
        }
        to {
          transform: scale(1);
          opacity: 1;
        }
      }

      @keyframes kenBurns {
        0% {
          transform: scale(1);
        }
        50% {
          transform: scale(1.1);
        }
        100% {
          transform: scale(1);
        }
      }

      .controls {
        position: absolute;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        gap: 10px;
        align-items: center;
        background: rgba(0, 0, 0, 0.7);
        padding: 10px 20px;
        border-radius: 30px;
        backdrop-filter: blur(10px);
      }

      .control-btn {
        background: rgba(255, 255, 255, 0.2);
        border: none;
        color: white;
        font-size: 20px;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        cursor: pointer;
        transition: all 0.3s;
      }

      .control-btn:hover {
        background: rgba(255, 255, 255, 0.4);
        transform: scale(1.1);
      }

      .control-btn:active {
        transform: scale(0.95);
      }

      .photo-counter {
        color: white;
        font-size: 14px;
        margin-left: 10px;
      }

      .idle-hint {
        position: absolute;
        top: 10px;
        right: 10px;
        background: rgba(0, 0, 0, 0.6);
        color: white;
        padding: 5px 12px;
        border-radius: 5px;
        font-size: 12px;
        opacity: 0.8;
      }

      .fullscreen-warning {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(255, 150, 0, 0.95);
        color: white;
        padding: 20px 30px;
        border-radius: 10px;
        font-size: 16px;
        font-weight: bold;
        text-align: center;
        cursor: pointer;
        animation: bounce 1s infinite;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
      }

      @keyframes bounce {
        0%, 100% {
          transform: translate(-50%, -50%) scale(1);
        }
        50% {
          transform: translate(-50%, -50%) scale(1.05);
        }
      }

      .fullscreen-hint {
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
      }

      .hint {
        margin-top: 15px;
        font-size: 13px;
        opacity: 0.7;
        line-height: 1.5;
      }
    `;
  }

  getCardSize() {
    return 5;
  }
}

customElements.define('photoframe-screensaver-card', PhotoFrameScreensaverCard);

// Export per debugging
window.PhotoFrameScreensaverCard = PhotoFrameScreensaverCard;
