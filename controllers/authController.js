
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const createAuthController = require('./authController.factory');

module.exports = createAuthController({
    bcrypt,
    pool
});
