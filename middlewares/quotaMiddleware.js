
const subscriptionModel = require('../models/subscriptionModel');
const createQuotaMiddleware = require('./quotaMiddleware.factory');

module.exports = createQuotaMiddleware(subscriptionModel);
