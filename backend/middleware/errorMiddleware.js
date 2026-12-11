//centralized error handling middlerware
export function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }
    const requestedStatus = err.status || err.statusCode;
    const statusCode= Number.isInteger(requestedStatus) &&requestedStatus >= 400 &&requestedStatus <= 599? requestedStatus: 500;

    console.error("Request error:", {name: err.name,status: statusCode, method: req.method});

    return res.status(statusCode).json({ message: statusCode >= 500? "Internal server error.": "Invalid request."});
}

//not found error handler
export function notFound(req, res) {
    return res.status(404).json({message: "Endpoint not found.",method:req.method,path:req.path});
}