export class Logger {
  info(message: string, data?: unknown): void {
    this.log("INFO", message, data);
  }

  warn(message: string, data?: unknown): void {
    this.log("WARN", message, data);
  }

  error(message: string, data?: unknown): void {
    this.log("ERROR", message, data);
  }

  private log(level: string, message: string, data?: unknown): void {
    const ts = new Date().toISOString();
    if (data === undefined) {
      console.log(`[${ts}] ${level} ${message}`);
      return;
    }
    console.log(`[${ts}] ${level} ${message}`, data);
  }
}
