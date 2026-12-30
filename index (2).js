// Vercel's /api/state route and the local API must use the same handler.
// The shared handler includes admin authentication and user-management routes.
module.exports = require('../api-index');
