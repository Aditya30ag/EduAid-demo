import { io } from "socket.io-client";

// In production, this would be an environment variable.
// Since this is a PoC, we point it to our local mock server.
const SOCKET_URL = "https://eduaid-poc.onrender.com";

export const socket = io(SOCKET_URL, {
  autoConnect: true,
  transports: ["websocket"]
});
