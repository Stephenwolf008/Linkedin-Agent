const { Scheduler } = require('./scheduler')

// Singleton scheduler instance shared across the server.
const scheduler = new Scheduler()

module.exports = { scheduler }
