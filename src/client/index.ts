import WebSocket from "ws";
import ChatSocket from "../misc/ChatSocket";

const socket = new WebSocket("ws://localhost:8080");
const chat = new ChatSocket(socket);