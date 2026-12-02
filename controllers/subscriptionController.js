
const subscriptionModel = require('../models/subscriptionModel');

const createSubscriptionController = require(
    './subscriptionController.factory'
);

module.exports = createSubscriptionController(subscriptionModel);
