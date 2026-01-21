# Stremio Fast Streams Addon

🚀 A Stremio addon that provides optimized streaming sources for movies, TV series, and anime with enhanced peer discovery.

## Features

- ⚡ **Fast Peer Discovery**: Includes 20+ public trackers and DHT nodes for maximum peer connectivity
- 📊 **Smart Quality Sorting**: Streams sorted by quality, seeders, and codec preference
- 🎬 **Multi-Content Support**: Works with movies and TV series
- 🔧 **Optimized for Speed**: Prioritizes well-seeded torrents for buffer-free playback

## Installation

### From Source

1. Clone or download this repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the addon:
   ```bash
   npm start
   ```
4. Add to Stremio:
   - Open Stremio
   - Go to Addons → Community Addons
   - Paste `http://127.0.0.1:7000/manifest.json` in the search box
   - Click Install

### Quick Start

```bash
cd stremio-fast-streams
npm install
npm start
```

## Configuration

Edit `src/config.js` to customize:
- `qualityOrder`: Preferred quality order (4K, 1080p, 720p, etc.)
- `minSeeders`: Minimum seeders threshold
- `maxStreams`: Maximum streams to return

## How It Works

1. **Receives Request**: When you select a movie/show in Stremio
2. **Fetches Streams**: Aggregates torrents from multiple sources
3. **Enhances Torrents**: Adds extra trackers for better peer discovery
4. **Sorts Results**: Ranks by quality, seeders, and codec
5. **Returns Best Streams**: Shows optimized list in Stremio

## Tech Stack

- Node.js
- Stremio Addon SDK
- node-fetch

## License

MIT
