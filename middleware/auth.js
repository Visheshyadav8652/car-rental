const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    // Look for security token inside request headers
    const token = req.header('Authorization');

    if (!token) {
        return res.status(401).json({ success: false, error: "Access denied. Token missing." });
    }

    try {
        // Strip out the word "Bearer " if it's sent along with the token string
        const cleanToken = token.startsWith('Bearer ') ? token.slice(7, token.length) : token;

        // Decrypt token
        const verified = jwt.verify(cleanToken, process.env.JWT_SECRET);
        req.user = {
            _id: verified.id 
        };  // Inject decrypted user ID into request context
        next();
    } catch (error) {
        res.status(400).json({ success: false, error: "Invalid token. Session expired." });
    }
};
