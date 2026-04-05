const jwt = require("jsonwebtoken");


const verifyToken = (req, res, next) => {
  const token =
    req.headers.authorization || req.headers.authorization || req.headers["authorization"];

  if (!token) {
    return res.status(403).json({
      success: false,
      message: "A token is required for authentication"
    });
  }
  try {
    const decoded = jwt.verify(token.replace('Bearer ',''), 'my-32-character-ultra-secure-and-ultra-long-secret');
    req.user = decoded;
  } catch (err) {
    console.log(err)
    return res.status(401).json({
      success: false,
      message: "Invalid Token"
    });
  }
  return next();
};

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "1") {
    return res.status(403).json({
      success: false,
      message: "Admin access required"
    });
  }
  next();
};

module.exports = {
  verifyToken,
  requireAdmin
};
