# 📷 PhotoFrame Screensaver Card

[![hacs_badge](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://github.com/hacs/integration)
[![GitHub Release](https://img.shields.io/github/release/YOUR_USERNAME/photoframe-screensaver-card.svg)](https://github.com/YOUR_USERNAME/photoframe-screensaver-card/releases)
[![License](https://img.shields.io/github/license/YOUR_USERNAME/photoframe-screensaver-card.svg)](LICENSE)

Custom Lovelace card for Home Assistant that displays a photo slideshow from your PhotoFrame add-on and automatically becomes a fullscreen screensaver when idle.

> **Perfect for tablets mounted on walls, kitchen displays, or any screen you want to transform into a smart digital photo frame!**

---

## ✨ Features

- 🖼️ **Widget Slideshow** - Beautiful photo slideshow embedded in your dashboard
- 💤 **Auto Screensaver** - Enters fullscreen automatically after idle timeout
- 🎬 **5 Transition Effects** - fade, slideLeft, slideRight, zoomIn, kenBurns
- 🎮 **Playback Controls** - Play/pause, previous/next navigation, photo counter
- 👆 **Touch-Friendly** - Tap anywhere to exit fullscreen mode
- 🔗 **PhotoFrame Integration** - Fetches photos from PhotoFrame add-on API
- ⚙️ **Fully Configurable** - Customize intervals, effects, card height, and more

---

## 📸 Screenshots

<!-- Add your screenshots here -->
*Widget Mode*
![Widget Mode](screenshots/widget-mode.png)

*Screensaver Mode*
![Screensaver Mode](screenshots/screensaver-mode.png)

---

## 📦 Installation

### Method 1: HACS (Recommended)

1. Open **HACS** in Home Assistant
2. Go to **Frontend**
3. Click **⋮** (menu) → **Custom repositories**
4. Add this repository URL: `https://github.com/YOUR_USERNAME/photoframe-screensaver-card`
5. Category: **Lovelace**
6. Click **Add**
7. Search for **"PhotoFrame Screensaver Card"**
8. Click **Download**
9. **Restart Home Assistant**

### Method 2: Manual Installation

1. Download `photoframe-screensaver-card.js` from the [latest release](https://github.com/YOUR_USERNAME/photoframe-screensaver-card/releases)
2. Copy the file to `<config>/www/photoframe-screensaver-card.js`
3. Add resource in Home Assistant:
   - **Settings** → **Dashboards** → **⋮ Menu** → **Resources**
   - Click **+ Add Resource**
   - **URL**: `/local/photoframe-screensaver-card.js`
   - **Type**: **JavaScript Module**
4. **Restart Home Assistant**

---

## 🎨 Configuration

### Basic Configuration

```yaml
type: custom:photoframe-screensaver-card
addon_url: http://homeassistant.local:5000
```

### Full Configuration

```yaml
type: custom:photoframe-screensaver-card
addon_url: http://homeassistant.local:5000  # PhotoFrame add-on URL (required)
idle_timeout: 30                            # Seconds before screensaver (default: 30)
slideshow_interval: 15                      # Seconds between photos (default: 15)
transition_effect: fade                     # Transition effect (default: fade)
show_controls: true                         # Show playback controls (default: true)
card_height: 400                            # Card height in pixels (default: 400)
```

### Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `addon_url` | string | **required** | URL of your PhotoFrame add-on |
| `idle_timeout` | number | `30` | Seconds of inactivity before entering screensaver mode |
| `slideshow_interval` | number | `15` | Seconds between photo transitions |
| `transition_effect` | string | `fade` | Transition effect (see effects below) |
| `show_controls` | boolean | `true` | Show play/pause and navigation controls |
| `card_height` | number | `400` | Height of the card in pixels (widget mode) |

### Available Transition Effects

| Effect | Description |
|--------|-------------|
| `fade` | Classic crossfade transition ✨ |
| `slideLeft` | Slides from right to left → |
| `slideRight` | Slides from left to right ← |
| `zoomIn` | Zoom in effect 🔍 |
| `kenBurns` | Cinematic Ken Burns effect 📽️ |

---

## 🚀 How It Works

### Widget Mode (Normal Dashboard)
- Displays slideshow with controls
- Shows photo counter (e.g., "3 / 15")
- Displays idle hint: "💤 30s inattivity → Fullscreen"

### Screensaver Mode (Auto-Fullscreen)
1. **Idle Detection** - Monitors mouse movement, touch, and keyboard activity
2. **Auto-Trigger** - After configured timeout (default 30s), enters fullscreen
3. **Fullscreen Slideshow** - Photo slideshow fills entire screen
4. **Exit on Touch** - Any click/touch/keyboard input exits fullscreen

### 💡 Important: First Use

**Modern browsers require one user interaction before allowing automatic fullscreen.**

- On first load, you'll see: **⚠️ Click qui per abilitare screensaver automatico**
- **Click once** on the card to unlock fullscreen capability
- This is a browser security requirement, not a bug
- After the first click, screensaver works automatically forever

---

## 🔌 Requirements

- **Home Assistant** 2024.1.0 or newer
- **PhotoFrame Add-on** running and accessible
- **Modern Browser** with Fullscreen API support (Chrome, Firefox, Safari, Edge)

### PhotoFrame Add-on

This card fetches photos from the [PhotoFrame](https://github.com/YOUR_USERNAME/photoframe) add-on.

Make sure PhotoFrame is:
- ✅ Installed and running
- ✅ Accessible at the configured `addon_url`
- ✅ Has photos uploaded

---

## 🎯 Example Dashboards

### Kitchen Tablet Display

```yaml
type: custom:photoframe-screensaver-card
addon_url: http://homeassistant.local:5000
idle_timeout: 20
slideshow_interval: 10
transition_effect: kenBurns
card_height: 600
```

### Wall-Mounted Frame (No Controls)

```yaml
type: custom:photoframe-screensaver-card
addon_url: http://homeassistant.local:5000
idle_timeout: 15
slideshow_interval: 20
transition_effect: fade
show_controls: false
card_height: 800
```

### Fast Slideshow

```yaml
type: custom:photoframe-screensaver-card
addon_url: http://homeassistant.local:5000
idle_timeout: 10
slideshow_interval: 5
transition_effect: slideLeft
card_height: 500
```

---

## 🔧 Troubleshooting

### Card doesn't appear in picker
- Verify the file is in `/config/www/`
- Check that the resource is added correctly
- **Restart Home Assistant**
- Clear browser cache (CTRL+SHIFT+R)

### "Nessuna foto disponibile"
- Make sure PhotoFrame add-on is running
- Check `addon_url` is correct
- Verify photos are uploaded in PhotoFrame
- Open browser console (F12) for errors

### Fullscreen not working / Orange warning
- **This is normal on first load!**
- Click once on the card to grant fullscreen permission
- Browser security requires one user gesture
- After first click, works automatically

### Photos not advancing
- Check browser console for errors
- Verify `slideshow_interval` is set correctly
- Make sure there are multiple photos (needs 2+ photos)

---

## 🎨 Advanced: Custom Styling

You can customize the card appearance using `card-mod`:

```yaml
type: custom:photoframe-screensaver-card
addon_url: http://homeassistant.local:5000
card_mod:
  style: |
    .card-container {
      border-radius: 20px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.3);
    }
```

---

## 🛠️ Development

### Local Testing

1. Clone the repository
2. Edit `dist/photoframe-screensaver-card.js`
3. Copy to Home Assistant's `www/` folder
4. Reload with CTRL+SHIFT+R in browser

### No Build Step Required

This is a **standalone JavaScript card** - no compilation or build process needed!

---

## 📝 Changelog

### v1.0.0 (2025-10-25)
- 🎉 Initial release
- ✨ Widget mode with slideshow
- 💤 Auto-screensaver with idle detection
- 🎬 5 transition effects
- 🎮 Playback controls
- 🔗 PhotoFrame API integration

---

## 🤝 Contributing

Contributions are welcome! Please open an issue or pull request.

---

## 📄 License

MIT License - See [LICENSE](LICENSE) file for details.

---

## ⭐ Support

If you find this card useful, please:
- ⭐ **Star this repository**
- 🐛 **Report bugs** via [Issues](https://github.com/YOUR_USERNAME/photoframe-screensaver-card/issues)
- 💡 **Request features** via [Discussions](https://github.com/YOUR_USERNAME/photoframe-screensaver-card/discussions)

---

**Made with ❤️ for the Home Assistant community by Edison ACDC**
