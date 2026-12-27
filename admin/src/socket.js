import { io } from "socket.io-client";

const URL =
  new URL(import.meta.env.VITE_API_URL || "http://localhost:5000", window.location.origin).origin;

export const socket = io(URL, {
  auth: (done) => done({ token: localStorage.getItem("adminToken") }),
  autoConnect: false,
});

export const connectSocket = () => {
  if (!socket.connected) {
    socket.connect();
  }
};

export default socket;
