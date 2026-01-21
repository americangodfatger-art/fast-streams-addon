/**
 * Stremio Fast Streams Addon
 * Provides optimized streaming sources for movies, TV series, and anime
 */

const { addonBuilder, serveHTTP } = require('stremio-addon-sdk');
const { getOptimizedStreams } = require('./src/streamOptimizer');
const config = require('./src/config');

// Addon Manifest
const manifest = {
    id: 'community.faststreaams',
    version: '1.0.0',
    name: 'Fast Streams',
    description: 'Optimized streaming sources for movies, TV series, and anime with enhanced peer discovery',
    logo: 'https://i.imgur.com/QgT6cZk.png',
    resources: ['stream'],
    types: ['movie', 'series'],
    idPrefixes: ['tt'],  // IMDB IDs
    catalogs: [],
    behaviorHints: {
        configurable: false
    }
};

// Create the addon builder
const builder = new addonBuilder(manifest);

// Stream Handler - Returns optimized streams for movies and series
builder.defineStreamHandler(async ({ type, id }) => {
    console.log(`[FastStreams] Request for ${type}: ${id}`);

    try {
        // Parse the ID (format: tt1234567 or tt1234567:1:2 for series)
        let imdbId, season, episode;

        if (type === 'series') {
            const parts = id.split(':');
            imdbId = parts[0];
            season = parseInt(parts[1]) || 1;
            episode = parseInt(parts[2]) || 1;
        } else {
            imdbId = id;
        }

        // Get optimized streams
        const streams = await getOptimizedStreams({
            type,
            imdbId,
            season,
            episode
        });

        console.log(`[FastStreams] Found ${streams.length} streams for ${imdbId}`);

        return { streams };
    } catch (error) {
        console.error(`[FastStreams] Error fetching streams:`, error.message);
        return { streams: [] };
    }
});

// Start the server
const port = process.env.PORT || 7000;

serveHTTP(builder.getInterface(), { port });

console.log(`
╔════════════════════════════════════════════════════════════╗
║              🚀 Fast Streams Addon Started 🚀              ║
╠════════════════════════════════════════════════════════════╣
║  Addon URL: http://127.0.0.1:${port}/manifest.json            ║
║                                                            ║
║  To install in Stremio:                                    ║
║  1. Open Stremio                                           ║
║  2. Go to Addons → Community Addons                        ║
║  3. Click the search box, paste the addon URL              ║
║  4. Click Install                                          ║
╚════════════════════════════════════════════════════════════╝
`);
