import * as readLine from 'node:readline';
import { Mutex } from 'async-mutex';
import { ReadStream, WriteStream } from 'node:tty';

export interface Progress {
    line: string;
    cursor: number;
};

export default class Terminal {
    private io: readLine.Interface;
    private inputStream: ReadStream;
    private outputStream: WriteStream;
    private mutex: Mutex;

    constructor(
        inputStream: ReadStream = process.stdin, 
        outputStream: WriteStream = process.stdout
    ) {
        this.inputStream = inputStream;
        this.outputStream = outputStream;
        this.io = readLine.createInterface({
            input: inputStream,
            output: outputStream
        });
        this.mutex = new Mutex();
    }
    async output(message: string): Promise<void> {
        return await this.mutex.runExclusive(() => {
            return new Promise((resolve) => {
                const progress = this.extract();
                this.io.write(`${message}\n`);
                this.restore(progress);
                setImmediate(resolve);
            });
        });
    }
    async input(): Promise<string> {
        const message = await new Promise<string>(resolve => this.io.question("", res => resolve(res)));
        await this.mutex.runExclusive(() => {
            readLine.moveCursor(this.outputStream, 0, -1);
            readLine.clearLine(this.outputStream, 0);
            readLine.cursorTo(this.outputStream, 0);
        });
        return message;
    }
    close(): void {
        this.io.close();
    }
    extract(): Progress {
        const line = this.io.line;
        const cursor = this.io.cursor;
        readLine.clearLine(this.outputStream, 0);
        readLine.cursorTo(this.outputStream, 0);
        return { line, cursor };
    }
    restore(progress: Progress): void {
        const { line, cursor } = progress;
        this.outputStream.write(line);
        readLine.cursorTo(this.outputStream, cursor);
    }
};