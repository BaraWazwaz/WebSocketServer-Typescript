import * as readLine from 'node:readline';
import { Mutex } from 'async-mutex';

export default class Terminal {
    private io: readLine.Interface;
    private mutex: Mutex;
    constructor() {
        this.io = readLine.createInterface(process.stdin, process.stdout);
        this.mutex = new Mutex();
    }
    async output(message: string): Promise<void> {
        return await this.mutex.runExclusive(() => {
            return new Promise((resolve) => {
                this.io.write(`${message}\n`);
                setImmediate(resolve);
            });
        });
    }
    async input(): Promise<string> {
        return await this.mutex.runExclusive(() => {
            return new Promise<string>(resolve => this.io.question("", answer => resolve(answer)));
        });
    }
    close(): void {
        this.io.close();
    }
};