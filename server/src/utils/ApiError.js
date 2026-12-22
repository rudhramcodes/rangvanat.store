// Throw from services; the error middleware turns it into { error } with this status.
export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}
