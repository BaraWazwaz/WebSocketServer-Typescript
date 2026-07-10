import * as fs from 'node:fs';
import * as path from 'node:path';

function getLogFilePath(): string | undefined {
    if (process.argv[0] !== `tsx` || process.argv[1] !== `watch`)
        return undefined;
    const scriptPath = process.argv[2] as string; 
    const baseName = path.basename(scriptPath, path.extname(scriptPath));
    return path.join(process.cwd(), `logs/${baseName}.log`);
}

const LOG_FILE_PATH = getLogFilePath();

export default function log(
    originalMethod: any,
    context: ClassMethodDecoratorContext
) {
    return function (this: any, ...args: any[]) {
        if (LOG_FILE_PATH) {
            const timestamp = new Date().toISOString();
            const methodName = String(context.name);
            const className = this?.constructor?.name || 'UnknownClass';
            const serializedArgs = JSON.stringify(args);
            const logLine = `[${timestamp}] ${className}.${methodName}() called with args: ${serializedArgs}\n`;
            fs.appendFile(LOG_FILE_PATH, logLine, (err) => {
                if (err) console.error(`[Internal Error] Failed to write log: ${err.message}`);
            });
        }
        return originalMethod.apply(this, args);
    };
}
