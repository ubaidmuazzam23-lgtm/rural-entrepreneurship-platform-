// server/src/middleware/authMiddleware.js

// Simple auth middleware - just check if token exists
// We'll skip Clerk verification for now to test the API
export const requireAuth = async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized - No token provided'
        });
      }
  
      const token = authHeader.split(' ')[1];
      
      // For now, just decode the JWT to get userId
      // In production, you should verify with Clerk
      try {
        // Simple JWT decode (not verification)
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        
        const payload = JSON.parse(jsonPayload);
        
        // Attach user info to request
        req.auth = {
          userId: payload.sub || payload.userId || 'test-user-id'
        };
        
        console.log('✅ Auth successful, userId:', req.auth.userId);
        next();
        
      } catch (decodeError) {
        console.error('Token decode error:', decodeError);
        // If decode fails, still allow for testing
        req.auth = {
          userId: 'test-user-id'
        };
        next();
      }
      
    } catch (error) {
      console.error('Authentication error:', error);
      return res.status(401).json({
        success: false,
        message: 'Unauthorized - Invalid token',
        error: error.message
      });
    }
  };
  
  // Optional: Custom middleware to extract user info
  export const attachUser = (req, res, next) => {
    if (req.auth && req.auth.userId) {
      req.userId = req.auth.userId;
    }
    next();
  };
  
  // Optional: Check if user is authenticated (without throwing error)
  export const optionalAuth = (req, res, next) => {
    if (req.auth && req.auth.userId) {
      req.userId = req.auth.userId;
    }
    next();
  };