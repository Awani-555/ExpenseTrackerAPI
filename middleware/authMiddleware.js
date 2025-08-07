const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    // 1. Check if Authorization header is present and starts with 'Bearer'
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided' });
    }

    // 2. Extract token from header: "Bearer <token>"
    const token = authHeader.split(' ')[1];

    // 3. Verify token using JWT_SECRET
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Find the user from the database using ID from decoded token
    const user = await User.findById(decoded.id).select('-password');

    // 5. Check if user still exists
    if (!user) {
      return res.status(401).json({ message: 'User no longer exists' });
    }

    // 6. Attach user to request object (for use in other routes)
    req.user = user;

    // 7. Call next() to pass control to the next middleware or route handler
    next();
  } catch (err) {
    // 8. Handle token errors (invalid or expired)
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    }
    return res.status(401).json({ message: 'Invalid token' });
  }
};

module.exports = protect;
