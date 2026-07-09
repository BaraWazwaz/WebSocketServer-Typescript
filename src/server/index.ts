import { WebSocketServer } from 'ws';
import Terminal from '../misc/io';

const wss = new WebSocketServer({port: 8080});

wss.on("connection", async socket => {
    const terminal = new Terminal();
    let activeClient = true;

    terminal.output(`[System] Connection initiated`);
    terminal.output(`[System] Client connected`);

    socket.on("message", async data => {
        await terminal.output(`C: ${data.toString()}`);
    });
    socket.on("close", async () => {
        await terminal.output(`[System] Client disconnected`);
        activeClient = false;
    });
    socket.on("error", async () => {
        await terminal.output(`[System] Socket crashed`);
        activeClient = false;
    });

    while (activeClient) {
        const message = await terminal.input();
        await terminal.output(`S: ${message}`);
        socket.send(message);
    }
    await terminal.output(`[System] Connection ended`);
    terminal.close();
});