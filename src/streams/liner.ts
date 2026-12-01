import { pipeline } from "node:stream/promises";

const lineNumberer = async () => {
  try {
    process.stdin.setEncoding("utf-8");
    await pipeline(
      process.stdin,
      async function* (source) {
        let buffer: any = "";
        let counter: number = 1;

        for await (const chunk of source) {
          buffer += chunk;
          const parts: string[] = buffer.split("\n");
          buffer = parts.pop();

          for (const line of parts) {
            yield `${counter} | ${line}\n`;
            counter++;
          }
        }
        if (buffer) {
          yield `${counter} | ${buffer}\n`;
          counter++;
        }
      },
      process.stdout,
    );
  } catch (error) {
    console.error("Произошла ошибка:", error);
    process.exitCode = 1;
  }
};

lineNumberer();
