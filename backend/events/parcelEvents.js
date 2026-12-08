const EventEmitter = require('events');

class ParcelEventEmitter extends EventEmitter {}

// Export one shared instance for the entire backend process
const parcelEvents = new ParcelEventEmitter();

module.exports = parcelEvents;
