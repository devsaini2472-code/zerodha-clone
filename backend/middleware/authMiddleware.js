const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
    
   console.log("Auth middleware is running");
   console.log("Cookies:", req.cookies);
   console.log("Cookie Header:", req.headers.cookie);
   const token = req.cookies.token;
    if(!token){
        return res.status(401).json({
            message: "Access denied. Please login first."
        });
    }
    try{
        console.log("Token exists:", Boolean(token));
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    }
    catch(error){
        console.log("JWT error:", error.message);
        return res.status(401).json({
            message: "Invalid of expired token"
        })
    }
}

module.exports = authMiddleware;