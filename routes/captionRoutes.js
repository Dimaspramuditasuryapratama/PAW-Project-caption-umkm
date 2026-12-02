
const captionController = require('../controllers/captionController');
const { requireLogin } = require('../middlewares/authMiddleware');
const { checkQuota } = require('../middlewares/quotaMiddleware');

const createCaptionRoutes = require('./captionRoutes.factory');

module.exports = createCaptionRoutes({
    captionController,
    requireLogin,
    checkQuota
});
