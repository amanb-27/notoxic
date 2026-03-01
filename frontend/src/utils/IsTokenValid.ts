import { jwtDecode } from "jwt-decode";

interface JwtPayload {
  exp?: number; // expiration time in seconds since epoch
  // add other fields here if needed, e.g. userId, roles
}

export function isTokenValid(): boolean {
  const token = localStorage.getItem("token");
  if (!token) return false;

  try {
    const decoded = jwtDecode<JwtPayload>(token);
    if (!decoded.exp) return false;

    const expiry = decoded.exp * 1000; // convert to milliseconds
    const now = Date.now();

    return now < expiry;
  } catch (error) {
    // Invalid token format
    return false;
  }
}
