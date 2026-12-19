import jwt from 'jsonwebtoken';
export function auth(req,res,next) {
 const token = (req.headers.authorization || '').replace(/^Bearer\s+/i,'');
 if (!token) return res.status(401).json({error:'Please sign in first.'});
 try { req.user = jwt.verify(token, process.env.JWT_SECRET || 'dev-only-secret'); next(); }
 catch { return res.status(401).json({error:'Session expired. Please sign in again.'}); }
}
export function allow(...roles) {
 return (req,res,next) => roles.includes(req.user?.role) ? next() : res.status(403).json({error:'You do not have permission.'});
}
