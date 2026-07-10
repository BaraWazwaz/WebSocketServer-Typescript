import { WebSocketServer } from 'ws';
import ChatSocket from '../misc/ChatSocket';

const wss = new WebSocketServer({port: 8080});
let chat: ChatSocket | undefined = undefined;
wss.on("connection", async socket => chat = new ChatSocket(socket));