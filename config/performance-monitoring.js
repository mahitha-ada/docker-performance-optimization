// Performance monitoring middleware
const performanceMonitoring = (req, res, next) => {
  const start = process.hrtime();
  
  // Add response hook to measure duration
  res.on('finish', () => {
    const end = process.hrtime(start);
    const duration = (end[0] * 1000) + (end[1] / 1000000); // Convert to ms
    
    console.log(`${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration.toFixed(2)}ms`);
    
    // Could send metrics to Prometheus or other monitoring systems here
  });
  
  next();
};

module.exports = performanceMonitoring;
