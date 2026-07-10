import { WebSocket } from "ws";
import Terminal from "./Terminal";
import log from './log'

export default class ChatSocket {
    private socket: WebSocket;
    private terminal: Terminal;
    private isChatOpen: boolean;
    private isSocketOpen: boolean;

    constructor(socket: WebSocket) {
        this.socket         = socket;
        this.terminal       = new Terminal();
        this.isChatOpen     = true;
        this.isSocketOpen   = true;

        this.socket.on("message", async (message) => {
            await this.terminal.output(`[Other] ${message.toString()}`);
        });
        this.socket.on("close", async () => {
            await this.terminal.output(`[System] Other disconnected`);
            await this.terminal.output(`[System] Connection ended`);
            this.isChatOpen = false;
        });
        this.socket.on("error", async () => {
            await this.terminal.output(`[System] Socket crashed`);
            await this.terminal.output(`[System] Connection ended`);
            this.isChatOpen = false;
        });
        this.start();
    }
    @log
    close() {
        if (this.isSocketOpen) {
            this.isSocketOpen = false;
            if (this.socket.readyState === WebSocket.OPEN       ||
                this.socket.readyState === WebSocket.CONNECTING) {
                this.socket.close();
            }
        }
        this.isChatOpen = false;
    }
    @log
    private async start() {
        while (this.isChatOpen) {
            const message = await this.terminal.input();
            if (message === `$exit`) {
                this.close();
                break;
            }
            if (!this.isChatOpen || this.socket.readyState !== WebSocket.OPEN)
                break;
            this.socket.send(message);
            await this.terminal.output(`[You] ${message}`);
        }
        this.terminal.close();
        process.exit(0);
    }
};