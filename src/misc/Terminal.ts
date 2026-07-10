import * as readLine from 'node:readline';
import { Mutex } from 'async-mutex';
import { ReadStream, WriteStream } from 'node:tty';
import log from './log';

export interface Progress {
    line: string;
    cursor: number;
}

export default class Terminal {
    private io: readLine.Interface;
    private inputStream: ReadStream;
    private outputStream: WriteStream;
    private mutex: Mutex;
    private isOpen: boolean;

    constructor(
        inputStream: ReadStream = process.stdin, 
        outputStream: WriteStream = process.stdout
    ) {
        this.inputStream = inputStream;
        this.outputStream = outputStream;
        this.io = readLine.createInterface({ input: inputStream, output: outputStream });
        this.mutex = new Mutex();
        this.isOpen = true;
    }
    @log
    async output(message: string): Promise<void> {
        return await this.mutex.runExclusive(() => {
            return new Promise((resolve) => {
                const progress = this.extract();
                if (this.isOpen) {
                    this.outputStream.write(`${message}\n`);
                }
                this.restore(progress);
                setImmediate(resolve);
            });
        });
    }
    @log
    async input(): Promise<string> {
        return new Promise<string>((resolve) => {
            if (!this.isOpen) {
                return resolve("");
            }
            const onLineInput = async (line: string) => {
                this.io.removeListener('line', onLineInput);
                await this.mutex.runExclusive(() => this.clear());
                resolve(line);
            };
            this.io.on('line', onLineInput);
        });
    }
    @log
    close(): void {
        this.mutex.runExclusive(() => {
            this.io.close();
            this.isOpen = false;
        });
    }
    @log
    private extract(): Progress {
        const line = this.io.line;
        const cursor = this.io.cursor;
        readLine.clearLine(this.outputStream, 0);
        readLine.cursorTo(this.outputStream, 0);
        return { line, cursor };
    }
    @log
    private restore(progress: Progress): void {
        const { line, cursor } = progress;
        if (line) {
            this.outputStream.write(line);
            readLine.cursorTo(this.outputStream, cursor);
        }
    }
    @log
    private clear(): void {
        readLine.moveCursor(this.outputStream, 0, -1);
        readLine.clearLine(this.outputStream, 0);
        readLine.cursorTo(this.outputStream, 0);
    }
}
