/**
 * Configuration for the Fast Streams addon
 */

const config = {
    // Preferred quality order (first = highest priority)
    qualityOrder: ['2160p', '1080p', '720p', '480p'],

    // Minimum seeders required to include a torrent
    minSeeders: 1,

    // Maximum number of streams to return
    maxStreams: 15,

    // Preferred video codecs (in order of preference)
    preferredCodecs: ['x265', 'HEVC', 'h265', 'x264', 'h264'],

    // Preferred audio codecs
    preferredAudio: ['Atmos', 'TrueHD', 'DTS-HD', 'DTS', 'AAC', 'AC3'],

    // Source priorities (higher = more trusted)
    sourcePriorities: {
        'RARBG': 10,
        'YTS': 9,
        'YIFY': 9,
        '1337x': 8,
        'TorrentGalaxy': 7,
        'EZTV': 7,
        'Default': 5
    },

    // Cache duration in seconds
    cacheDuration: 3600
};

module.exports = config;
