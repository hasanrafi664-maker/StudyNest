export function notFound(req, res) {
  res.status(404).json({ message: 'API route not found.' });
}

export function errorHandler(error, req, res, next) {
  console.error(error);
  if (error.code === 11000) return res.status(409).json({ message: 'That value already exists.' });
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: error.message });
  }
  if (error.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ message: 'File is larger than the allowed limit.' });
  if (error.message === 'Unsupported file type') return res.status(415).json({ message: error.message });
  res.status(error.status || 500).json({ message: error.message || 'Internal server error.' });
}
