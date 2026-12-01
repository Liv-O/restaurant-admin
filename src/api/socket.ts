// VITE_API_URL is a full URL locally (http://localhost:3000/api/v1) and relative in production (/api/v1).
// The second argument is the base for a relative URL; a full URL ignores it.
export const SOCKET_URL = new URL(import.meta.env.VITE_API_URL, window.location.origin).origin;
