const express = require('express');
const morgan = require('morgan');
const compression = require('compression');
const cache = require('memory-cache');
const path = require('path');
const os = require('os');
const performanceMonitoring = require('./config/performance-monitoring');

// Create Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Performance optimization 1: Enable compression for all responses
app.use(compression());

// Performance optimization 2: Configure logging - use 'dev' for development, 'combined' for production
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Performance optimization 3: Add custom performance monitoring middleware
app.use(performanceMonitoring);

// Performance optimization 4: Serve static files with cache headers
app.use(express.static(path.join(__dirname, 'public'), {
  maxAge: '1d', // Cache static assets for 1 day
  etag: true,   // Enable ETags for conditional requests
}));

// Import chart routes
const chartRoutes = require('./routes/charts');
app.use('/charts', chartRoutes);

// Performance optimization 4: Simple in-memory cache middleware
const cacheMiddleware = (duration) => {
  return (req, res, next) => {
    const key = '__express__' + req.originalUrl || req.url;
    const cachedBody = cache.get(key);
    
    if (cachedBody) {
      res.send(cachedBody);
      return;
    } else {
      res.sendResponse = res.send;
      res.send = (body) => {
        cache.put(key, body, duration * 1000);
        res.sendResponse(body);
      };
      next();
    }
  };
};

// Routes
app.get('/', (req, res) => {
  res.send(`
    <html>
      <head>
        <title>Docker Performance Demo</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
          h1 { color: #333; }
          .container { max-width: 800px; margin: 0 auto; }
          .endpoint { background: #f4f4f4; padding: 10px; margin-bottom: 10px; border-radius: 4px; }
          code { background: #eee; padding: 2px 5px; border-radius: 3px; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>Docker Performance Optimization Demo</h1>
          <p>This application demonstrates various performance optimization techniques for Node.js applications running in Docker containers.</p>
          
          <h2>Available Endpoints:</h2>
          <div class="endpoint">
            <p><strong>GET /api/cpu-intensive</strong> - CPU-intensive operation (fibonacci calculation)</p>
            <p>Query params: <code>?n=30</code> (number to calculate)</p>
          </div>
          
          <div class="endpoint">
            <p><strong>GET /api/memory-intensive</strong> - Memory-intensive operation</p>
            <p>Query params: <code>?size=1000000</code> (array size to generate)</p>
          </div>
          
          <div class="endpoint">
            <p><strong>GET /api/io-intensive</strong> - I/O-intensive operation (file read/write)</p>
            <p>Query params: <code>?iterations=1000</code> (number of operations)</p>
          </div>
          
          <div class="endpoint">
            <p><strong>GET /api/cached</strong> - Cached response example</p>
            <p>This endpoint demonstrates in-memory caching</p>
          </div>
          
          <div class="endpoint">
            <p><strong>GET /api/system-info</strong> - Container system information</p>
            <p>Shows current resource usage and limits</p>
          </div>
        </div>
      </body>
    </html>
  `);
});

// CPU-intensive endpoint - Fibonacci calculation
app.get('/api/cpu-intensive', (req, res) => {
  const n = parseInt(req.query.n) || 30;
  
  const startTime = process.hrtime();
  
  // Recursive Fibonacci - intentionally inefficient for demo purposes
  const fibonacci = (n) => {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
  };
  
  const result = fibonacci(n);
  const endTime = process.hrtime(startTime);
  const duration = endTime[0] * 1000 + endTime[1] / 1000000; // Convert to ms
  
  res.json({
    input: n,
    result: result,
    duration: `${duration.toFixed(2)}ms`
  });
});

// Memory-intensive endpoint
app.get('/api/memory-intensive', (req, res) => {
  const size = parseInt(req.query.size) || 1000000;
  
  const startTime = process.hrtime();
  
  // Create a large array and perform operations on it
  const largeArray = new Array(size).fill(0).map((_, i) => i);
  const sum = largeArray.reduce((acc, val) => acc + val, 0);
  
  const endTime = process.hrtime(startTime);
  const duration = endTime[0] * 1000 + endTime[1] / 1000000; // Convert to ms
  
  const memoryUsage = process.memoryUsage();
  
  res.json({
    arraySize: size,
    sum: sum,
    duration: `${duration.toFixed(2)}ms`,
    memoryUsage: {
      rss: `${Math.round(memoryUsage.rss / 1024 / 1024)} MB`,
      heapTotal: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)} MB`,
      heapUsed: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)} MB`,
      external: `${Math.round(memoryUsage.external / 1024 / 1024)} MB`
    }
  });
});

// I/O-intensive endpoint
const fs = require('fs').promises;
app.get('/api/io-intensive', async (req, res) => {
  const iterations = parseInt(req.query.iterations) || 1000;
  const testFile = path.join(__dirname, 'io-test.txt');
  
  const startTime = process.hrtime();
  
  try {
    for (let i = 0; i < iterations; i++) {
      // Write and read a test file repeatedly
      await fs.writeFile(testFile, `Test data iteration ${i}\n`.repeat(100));
      const data = await fs.readFile(testFile, 'utf8');
    }
    
    // Clean up
    await fs.unlink(testFile);
    
    const endTime = process.hrtime(startTime);
    const duration = endTime[0] * 1000 + endTime[1] / 1000000; // Convert to ms
    
    res.json({
      iterations: iterations,
      duration: `${duration.toFixed(2)}ms`
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Cached endpoint example
app.get('/api/cached', cacheMiddleware(30), (req, res) => {
  // Simulate a slow operation
  const startTime = process.hrtime();
  
  // Artificial delay to simulate processing
  setTimeout(() => {
    const endTime = process.hrtime(startTime);
    const duration = endTime[0] * 1000 + endTime[1] / 1000000; // Convert to ms
    
    res.json({
      message: "This response is cached for 30 seconds",
      timestamp: new Date().toISOString(),
      duration: `${duration.toFixed(2)}ms`
    });
  }, 500);
});

// System information endpoint
app.get('/api/system-info', (req, res) => {
  const cpuInfo = os.cpus();
  const totalMemory = os.totalmem();
  const freeMemory = os.freemem();
  const memoryUsage = process.memoryUsage();
  
  res.json({
    container: {
      hostname: os.hostname(),
      platform: os.platform(),
      release: os.release(),
      type: os.type(),
      uptime: `${Math.floor(os.uptime() / 60)} minutes`
    },
    cpu: {
      model: cpuInfo[0].model,
      speed: `${cpuInfo[0].speed} MHz`,
      cores: cpuInfo.length
    },
    memory: {
      total: `${Math.round(totalMemory / 1024 / 1024)} MB`,
      free: `${Math.round(freeMemory / 1024 / 1024)} MB`,
      usage: `${Math.round((totalMemory - freeMemory) / totalMemory * 100)}%`,
      process: {
        rss: `${Math.round(memoryUsage.rss / 1024 / 1024)} MB`,
        heapTotal: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)} MB`,
        heapUsed: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)} MB`
      }
    },
    loadAverage: os.loadavg()
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`CPU cores available: ${os.cpus().length}`);
  console.log(`Memory limit: ${Math.round(os.totalmem() / 1024 / 1024)} MB`);
});
