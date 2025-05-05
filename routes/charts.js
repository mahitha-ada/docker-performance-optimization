// Generate performance charts route
const express = require('express');
const router = express.Router();
const ChartGenerator = require('../config/chart-generator');

// Create chart generator instance
const chartGenerator = new ChartGenerator();

// Route to generate and display all performance charts
router.get('/performance-charts', (req, res) => {
  // Generate all charts
  const charts = chartGenerator.generateAllCharts();
  
  // Send HTML response with links to charts
  res.send(`
    <html>
      <head>
        <title>Docker Performance Optimization Charts</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
          h1, h2 { color: #333; }
          .container { max-width: 800px; margin: 0 auto; }
          .chart-link { display: block; margin: 20px 0; padding: 15px; background: #f4f4f4; border-radius: 4px; text-decoration: none; color: #333; }
          .chart-link:hover { background: #e9e9e9; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>Docker Performance Optimization Charts</h1>
          <p>The following charts visualize the performance differences between optimized and unoptimized Docker containers:</p>
          
          <a class="chart-link" href="/${charts.responseTime}">
            <h2>Response Time Comparison</h2>
            <p>Compare response times across different types of operations</p>
          </a>
          
          <a class="chart-link" href="/${charts.throughput}">
            <h2>Throughput Comparison</h2>
            <p>Compare requests per second across different types of operations</p>
          </a>
          
          <a class="chart-link" href="/${charts.resourceUsage}">
            <h2>Resource Usage Comparison</h2>
            <p>Compare CPU, memory, and other resource usage metrics</p>
          </a>
        </div>
      </body>
    </html>
  `);
});

module.exports = router;
