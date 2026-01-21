/**
 * Stream Optimizer Module
 * Fetches and optimizes streaming sources for Stremio
 */

const fetch = require('node-fetch');
const { getAllSources, TRACKERS } = require('./trackers');
const config = require('./config');

// Sample torrent data for demonstration
// In production, this would connect to torrent indexer APIs
const SAMPLE_TORRENTS = {
    // Big Buck Bunny (tt1254207) - Free test content
    'tt1254207': [
        {
            name: '🎬 Big Buck Bunny',
            title: '1080p • MKV • 276MB',
            infoHash: 'dd8255ecdc7ca55fb0bbf81323d87062db1f6d1c',
            quality: '1080p',
            size: '276 MB',
            seeders: 150
        }
    ],
    // Sintel (tt1727587) - Free test content  
    'tt1727587': [
        {
            name: '🎬 Sintel',
            title: '1080p • MKV • 129MB',
            infoHash: '08ada5a7a6183aae1e09d831df6748d566095a10',
            quality: '1080p',
            size: '129 MB',
            seeders: 100
        }
    ]
};

/**
 * Parse quality from torrent name
 * @param {string} name - Torrent name
 * @returns {string} Quality string
 */
function parseQuality(name) {
    const qualityPatterns = [
        { pattern: /2160p|4k|uhd/i, quality: '2160p' },
        { pattern: /1080p|fullhd|fhd/i, quality: '1080p' },
        { pattern: /720p|hd/i, quality: '720p' },
        { pattern: /480p|sd/i, quality: '480p' },
        { pattern: /360p/i, quality: '360p' }
    ];

    for (const { pattern, quality } of qualityPatterns) {
        if (pattern.test(name)) return quality;
    }
    return 'Unknown';
}

/**
 * Parse codec from torrent name
 * @param {string} name - Torrent name
 * @returns {string} Codec string
 */
function parseCodec(name) {
    if (/x265|hevc|h\.?265/i.test(name)) return 'HEVC';
    if (/x264|h\.?264/i.test(name)) return 'H.264';
    if (/xvid/i.test(name)) return 'XviD';
    if (/av1/i.test(name)) return 'AV1';
    return '';
}

/**
 * Parse file size from string
 * @param {string} sizeStr - Size string like "1.5 GB"
 * @returns {number} Size in bytes
 */
function parseSize(sizeStr) {
    const match = sizeStr.match(/([\d.]+)\s*(GB|MB|KB|TB)/i);
    if (!match) return 0;

    const value = parseFloat(match[1]);
    const unit = match[2].toUpperCase();

    const multipliers = {
        'KB': 1024,
        'MB': 1024 * 1024,
        'GB': 1024 * 1024 * 1024,
        'TB': 1024 * 1024 * 1024 * 1024
    };

    return value * (multipliers[unit] || 1);
}

/**
 * Calculate stream score for sorting
 * @param {Object} stream - Stream object
 * @returns {number} Score (higher is better)
 */
function calculateScore(stream) {
    let score = 0;

    // Quality score
    const qualityScores = {
        '2160p': 100,
        '1080p': 80,
        '720p': 60,
        '480p': 40,
        '360p': 20,
        'Unknown': 10
    };
    score += qualityScores[stream.quality] || 10;

    // Seeders score (logarithmic to prevent too much weight)
    score += Math.min(50, Math.log10(stream.seeders + 1) * 20);

    // Codec bonus
    if (stream.codec === 'HEVC') score += 15;
    if (stream.codec === 'H.264') score += 10;
    if (stream.codec === 'AV1') score += 20;

    return score;
}

/**
 * Format stream for Stremio
 * @param {Object} torrent - Torrent data
 * @param {string} type - Content type (movie/series)
 * @returns {Object} Stremio stream object
 */
function formatStream(torrent, type) {
    const quality = torrent.quality || parseQuality(torrent.name);
    const codec = torrent.codec || parseCodec(torrent.name);
    const seeders = torrent.seeders || 0;

    // Build stream name with quality badge
    let streamName = `⚡ Fast Streams\n${quality}`;
    if (codec) streamName += ` • ${codec}`;

    // Build description
    let description = '';
    if (torrent.size) description += `📦 ${torrent.size}`;
    if (seeders > 0) description += ` • 👥 ${seeders} seeders`;
    if (torrent.source) description += `\n📍 ${torrent.source}`;

    return {
        name: streamName,
        description: description || torrent.title,
        infoHash: torrent.infoHash,
        sources: getAllSources(),
        behaviorHints: {
            bingeGroup: `fast-streams-${quality}`,
            notWebReady: true
        },
        // Store metadata for sorting
        _meta: {
            quality,
            codec,
            seeders,
            size: parseSize(torrent.size || '0 MB')
        }
    };
}

/**
 * Search for torrents from various sources
 * @param {Object} params - Search parameters
 * @returns {Promise<Array>} Array of torrent results
 */
async function searchTorrents({ type, imdbId, season, episode }) {
    const results = [];

    // Check sample data first (for testing with free content)
    if (SAMPLE_TORRENTS[imdbId]) {
        results.push(...SAMPLE_TORRENTS[imdbId]);
    }

    // Try to fetch from Torrentio (a popular Stremio addon that aggregates torrents)
    try {
        const torrentioUrl = type === 'series'
            ? `https://torrentio.strem.fun/stream/${type}/${imdbId}:${season}:${episode}.json`
            : `https://torrentio.strem.fun/stream/${type}/${imdbId}.json`;

        const response = await fetch(torrentioUrl, {
            timeout: 10000,
            headers: {
                'User-Agent': 'Stremio-FastStreams/1.0'
            }
        });

        if (response.ok) {
            const data = await response.json();
            if (data.streams && data.streams.length > 0) {
                // Convert Torrentio streams to our format
                for (const stream of data.streams) {
                    if (stream.infoHash) {
                        results.push({
                            name: stream.name || 'Unknown',
                            title: stream.title || '',
                            infoHash: stream.infoHash,
                            quality: parseQuality(stream.name || stream.title || ''),
                            size: extractSize(stream.title || ''),
                            seeders: extractSeeders(stream.title || ''),
                            source: extractSource(stream.name || stream.title || ''),
                            fileIdx: stream.fileIdx
                        });
                    }
                }
            }
        }
    } catch (error) {
        console.log(`[FastStreams] Torrentio fetch failed: ${error.message}`);
    }

    return results;
}

/**
 * Extract size from stream description
 * @param {string} text - Description text
 * @returns {string} Size string
 */
function extractSize(text) {
    const match = text.match(/([\d.]+)\s*(GB|MB|KB|TB)/i);
    return match ? `${match[1]} ${match[2].toUpperCase()}` : '';
}

/**
 * Extract seeders count from stream description
 * @param {string} text - Description text
 * @returns {number} Seeders count
 */
function extractSeeders(text) {
    const match = text.match(/👤\s*(\d+)/);
    return match ? parseInt(match[1]) : 0;
}

/**
 * Extract source from stream name
 * @param {string} text - Name/title text
 * @returns {string} Source name
 */
function extractSource(text) {
    const sources = ['RARBG', 'YTS', 'YIFY', '1337x', 'TorrentGalaxy', 'EZTV', 'ThePirateBay', 'Nyaa'];
    for (const source of sources) {
        if (text.toLowerCase().includes(source.toLowerCase())) {
            return source;
        }
    }
    return '';
}

/**
 * Get optimized streams for content
 * @param {Object} params - Request parameters
 * @returns {Promise<Array>} Optimized stream array
 */
async function getOptimizedStreams({ type, imdbId, season, episode }) {
    // Search for torrents
    const torrents = await searchTorrents({ type, imdbId, season, episode });

    if (torrents.length === 0) {
        return [];
    }

    // Convert to Stremio format
    let streams = torrents.map(t => formatStream(t, type));

    // Filter by minimum seeders
    streams = streams.filter(s => (s._meta?.seeders || 0) >= config.minSeeders);

    // Sort by score (best streams first)
    streams.sort((a, b) => calculateScore(b._meta) - calculateScore(a._meta));

    // Limit results
    streams = streams.slice(0, config.maxStreams);

    // Remove internal metadata before returning
    return streams.map(({ _meta, ...stream }) => stream);
}

module.exports = {
    getOptimizedStreams,
    parseQuality,
    parseCodec,
    calculateScore
};
