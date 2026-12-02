
const captionModel = require('../models/captionModel');
const geminiService = require('../services/gemini.service');
const subscriptionModel = require('../models/subscriptionModel');

const createCaptionController = require('./captionController.factory');

module.exports = createCaptionController({
    captionModel,
    geminiService,
    subscriptionModel
});
