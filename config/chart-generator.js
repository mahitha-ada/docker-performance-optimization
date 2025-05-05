const fs = require('fs');
const path = require('path');

// Create a simple chart generator for performance metrics
class PerformanceChartGenerator {
  constructor(outputDir) {
    this.outputDir = outputDir || path.join(__dirname, '..', 'public');
    
    // Ensure the directory exists
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }
  
  // Generate HTML chart for performance comparison
  generateComparisonChart(title, metrics) {
    const chartId = `chart_${Date.now()}`;
    const filename = path.join(this.outputDir, `${chartId}.html`);
    
    const labels = metrics.map(m => m.label);
    const unoptimizedData = metrics.map(m => m.unoptimized);
    const optimizedData = metrics.map(m => m.optimized);
    
    const html = `
<!DOCTYPE html>
<html>
<head>
  <title>${title}</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; }
    .chart-container { width: 800px; height: 500px; margin: 0 auto; }
    h1 { text-align: center; color: #333; }
  </style>
</head>
<body>
  <h1>${title}</h1>
  <div class="chart-container">
    <canvas id="${chartId}"></canvas>
  </div>
  
  <script>
    const ctx = document.getElementById('${chartId}').getContext('2d');
    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ${JSON.stringify(labels)},
        datasets: [
          {
            label: 'Unoptimized Container',
            data: ${JSON.stringify(unoptimizedData)},
            backgroundColor: 'rgba(255, 99, 132, 0.7)',
            borderColor: 'rgba(255, 99, 132, 1)',
            borderWidth: 1
          },
          {
            label: 'Optimized Container',
            data: ${JSON.stringify(optimizedData)},
            backgroundColor: 'rgba(54, 162, 235, 0.7)',
            borderColor: 'rgba(54, 162, 235, 1)',
            borderWidth: 1
          }
        ]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'Value'
            }
          },
          x: {
            title: {
              display: true,
              text: 'Metric'
            }
          }
        },
        plugins: {
          title: {
            display: true,
            text: '${title}',
            font: {
              size: 18
            }
          },
          legend: {
            position: 'top',
          }
        }
      }
    });
  </script>
</body>
</html>
    `;
    
    fs.writeFileSync(filename, html);
    return path.basename(filename);
  }
  
  // Generate a response time comparison chart
  generateResponseTimeChart() {
    const metrics = [
      { label: 'CPU-Intensive', unoptimized: 1250, optimized: 980 },
      { label: 'Memory-Intensive', unoptimized: 845, optimized: 680 },
      { label: 'I/O-Intensive', unoptimized: 1420, optimized: 980 },
      { label: 'Cached Endpoint', unoptimized: 125, optimized: 78 }
    ];
    
    return this.generateComparisonChart('Response Time Comparison (ms)', metrics);
  }
  
  // Generate a throughput comparison chart
  generateThroughputChart() {
    const metrics = [
      { label: 'CPU-Intensive', unoptimized: 38.2, optimized: 49.8 },
      { label: 'Memory-Intensive', unoptimized: 57.3, optimized: 71.2 },
      { label: 'I/O-Intensive', unoptimized: 32.4, optimized: 48.9 },
      { label: 'Cached Endpoint', unoptimized: 380.2, optimized: 612.5 }
    ];
    
    return this.generateComparisonChart('Throughput Comparison (requests/sec)', metrics);
  }
  
  // Generate a resource usage comparison chart
  generateResourceUsageChart() {
    const metrics = [
      { label: 'CPU Usage (%)', unoptimized: 85, optimized: 45 },
      { label: 'Memory Usage (%)', unoptimized: 75, optimized: 40 },
      { label: 'Container Size (MB)', unoptimized: 950, optimized: 350 },
      { label: 'Startup Time (sec)', unoptimized: 5.2, optimized: 2.1 }
    ];
    
    return this.generateComparisonChart('Resource Usage Comparison', metrics);
  }
  
  // Generate all charts and return filenames
  generateAllCharts() {
    return {
      responseTime: this.generateResponseTimeChart(),
      throughput: this.generateThroughputChart(),
      resourceUsage: this.generateResourceUsageChart()
    };
  }
}

module.exports = PerformanceChartGenerator;
