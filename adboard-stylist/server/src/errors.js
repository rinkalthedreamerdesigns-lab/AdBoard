/** An error whose message is safe to show to the visitor. */
export class HttpError extends Error {
  constructor(status, message, code = 'error') {
    super(message)
    this.status = status
    this.code = code
  }
}

export const wrap = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next)
