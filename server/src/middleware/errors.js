const { ZodError } = require('zod');

class AppError extends Error {
  constructor(status, message, field) {
    super(message);
    this.status = status;
    this.field = field;
  }
}

const notFound = (req, res, next) => next(new AppError(404, 'Route not found'));

// One place that turns every error into { message, field? }. No stack traces leave the server.
const errorHandler = (err, req, res, next) => {
  if (err instanceof ZodError) {
    const issue = err.issues[0];
    return res.status(400).json({ message: issue.message, field: issue.path.join('.') || undefined });
  }
  if (err instanceof AppError) {
    return res.status(err.status).json({ message: err.message, ...(err.field && { field: err.field }) });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body is not valid JSON' });
  }
  console.error(err);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
};

module.exports = { AppError, notFound, errorHandler };
