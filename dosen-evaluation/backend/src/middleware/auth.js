import jwt from "jsonwebtoken";

export function requireAuth(req, res, next) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Token tidak ditemukan." });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload; // { id, role, name, email }
    return next();
  } catch (e) {
    return res.status(401).json({ message: "Token tidak valid / kadaluarsa." });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: "Belum login." });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Akses ditolak." });
    }
    return next();
  };
}
