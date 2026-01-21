/**
 * Reliable public torrent trackers for enhanced peer discovery
 * These trackers help find more seeders/peers for faster downloads
 */

const TRACKERS = [
    // UDP Trackers (fastest)
    'udp://tracker.opentrackr.org:1337/announce',
    'udp://open.stealth.si:80/announce',
    'udp://tracker.torrent.eu.org:451/announce',
    'udp://tracker.bittor.pw:1337/announce',
    'udp://public.popcorn-tracker.org:6969/announce',
    'udp://tracker.dler.org:6969/announce',
    'udp://exodus.desync.com:6969/announce',
    'udp://open.demonii.com:1337/announce',
    'udp://tracker.openbittorrent.com:6969/announce',
    'udp://explodie.org:6969/announce',
    'udp://uploads.gamecoast.net:6969/announce',
    'udp://tracker.tiny-vps.com:6969/announce',
    'udp://tracker.theoks.net:6969/announce',
    'udp://tracker.dump.cl:6969/announce',
    'udp://tracker1.bt.moack.co.kr:80/announce',

    // HTTP/HTTPS Trackers (more reliable but slower)
    'http://tracker.opentrackr.org:1337/announce',
    'https://tracker.tamersunion.org:443/announce',
    'https://tracker.gbitt.info:443/announce',
    'http://tracker.files.fm:6969/announce'
];

// DHT nodes for additional peer discovery
const DHT_NODES = [
    'dht:router.bittorrent.com:6881',
    'dht:router.utorrent.com:6881',
    'dht:dht.transmissionbt.com:6881'
];

/**
 * Get tracker sources formatted for Stremio
 * @returns {string[]} Array of tracker sources
 */
function getTrackerSources() {
    return TRACKERS.map(tracker => `tracker:${tracker}`);
}

/**
 * Get all sources (trackers + DHT) for maximum peer discovery
 * @returns {string[]} Array of all sources
 */
function getAllSources() {
    return [...getTrackerSources(), ...DHT_NODES];
}

module.exports = {
    TRACKERS,
    DHT_NODES,
    getTrackerSources,
    getAllSources
};
