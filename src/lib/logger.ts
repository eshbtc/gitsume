type LogLevel = 'debug' | 'info' | 'warn' | 'error'

interface LogEntry {
  level: LogLevel
  message: string
  data?: any
  timestamp: string
  userId?: string
  sessionId?: string
}

class Logger {
  private log(level: LogLevel, message: string, data?: any, userId?: string) {
    const entry: LogEntry = {
      level,
      message,
      data,
      timestamp: new Date().toISOString(),
      userId,
      sessionId: this.getSessionId()
    }

    // In development, log to console
    if (process.env.NODE_ENV === 'development') {
      const color = {
        debug: '\x1b[36m', // cyan
        info: '\x1b[32m',  // green
        warn: '\x1b[33m',  // yellow
        error: '\x1b[31m'  // red
      }[level]

      console.log(`${color}[${level.toUpperCase()}]\x1b[0m ${message}`, data || '')
    }

    // In production, you would send to a logging service
    // this.sendToLoggingService(entry)
  }

  private getSessionId(): string {
    // In a real app, you'd get this from the session
    return 'anonymous'
  }

  debug(message: string, data?: any, userId?: string) {
    this.log('debug', message, data, userId)
  }

  info(message: string, data?: any, userId?: string) {
    this.log('info', message, data, userId)
  }

  warn(message: string, data?: any, userId?: string) {
    this.log('warn', message, data, userId)
  }

  error(message: string, error?: Error | any, userId?: string) {
    const errorData = error instanceof Error
      ? { message: error.message, stack: error.stack }
      : error

    this.log('error', message, errorData, userId)
  }

  // Specialized logging methods
  apiCall(method: string, path: string, statusCode: number, duration: number, userId?: string) {
    this.info(`API ${method} ${path}`, {
      statusCode,
      duration: `${duration}ms`,
      method,
      path
    }, userId)
  }

  authEvent(event: string, userId?: string, data?: any) {
    this.info(`Auth: ${event}`, data, userId)
  }

  githubApiCall(endpoint: string, statusCode: number, userId?: string) {
    this.info(`GitHub API: ${endpoint}`, { statusCode }, userId)
  }

  databaseQuery(operation: string, table: string, duration: number, userId?: string) {
    this.debug(`DB ${operation} on ${table}`, { duration: `${duration}ms` }, userId)
  }
}

export const logger = new Logger()
