import * as readLine from 'node:readline';

export default class Terminal {
    private io: readLine.Interface;
    constructor() {
        this.io = readLine.createInterface(process.stdin, process.stdout);
    }
    output(message: string): Promise<void> {
        return new Promise((resolve) => {
            this.io.write(`${message}\n`);
            setImmediate(resolve);
        });
    }
    input(): Promise<string> {
        return new Promise<string>(resolve => this.io.question("", answer => resolve(answer)));
    }
    close(): void {
        this.io.close();
    }
};