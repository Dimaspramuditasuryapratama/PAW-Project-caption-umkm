
const requireLogin = (req, res, next) => {
    if (!req.session || !req.session.userId) {
        return res.redirect('/login');
    }

    next();
};

const redirectIfLoggedIn = (req, res, next) => {
    if (req.session && req.session.userId) {
        return res.redirect('/');
    }

    next();
};

module.exports = {
    requireLogin,
    redirectIfLoggedIn
};
