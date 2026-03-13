export const ErrorHandler = (err, req, res, next) => {
  if (err) {
    if (err.name === "ValidationError") {
      res.status(422).json({
        status: "error",
        message: err.message,
      });
    } else if (err.name === "UnauthorizedError") {
      res.status(401).json({
        status: "error",
        message: err.message,
      });
    } else if (err.name === "JsonWebTokenError") {
      res.status(401).json({
        status: "error",
        message: err.message,
      });
    } else if (err.name === "TokenExpiredError") {
      res.status(401).json({
        status: "error",
        message: err.message,
      });
    } else if (err.name === "routerNotFound") {
      res.status(404).json({
        status: "error",
        message: err.message,
      });
    } else {
      res.status(500).json({
        status: "error",
        message: err.message,
      });
    }
  }
};
