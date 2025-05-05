# Docker Performance Optimization Demo

This repository contains a Node.js application and Docker configuration files that demonstrate various performance optimization techniques for containerized applications.

## Project Structure

- `server.js` - Node.js application with various performance testing endpoints
- `Dockerfile` - Unoptimized Docker configuration
- `Dockerfile.optimized` - Optimized Docker configuration with performance enhancements
- `docker-compose.yml` - Docker Compose configuration for running both versions side by side
- `jmeter-test-plan.jmx` - JMeter test plan for performance benchmarking

## Available Endpoints

- `/` - Home page with endpoint documentation
- `/api/cpu-intensive` - CPU-intensive operation (fibonacci calculation)
- `/api/memory-intensive` - Memory-intensive operation
- `/api/io-intensive` - I/O-intensive operation (file read/write)
- `/api/cached` - Cached response example
- `/api/system-info` - Container system information

## Running the Application

### Using Docker Compose

```bash
# Start both optimized and unoptimized versions
docker-compose up -d

# Access the unoptimized version at http://localhost:3000
# Access the optimized version at http://localhost:3001
```

### Building and Running Individual Containers

```bash
# Build and run the unoptimized version
docker build -t docker-perf-demo:unoptimized .
docker run -p 3000:3000 docker-perf-demo:unoptimized

# Build and run the optimized version
docker build -t docker-perf-demo:optimized -f Dockerfile.optimized .
docker run -p 3001:3000 docker-perf-demo:optimized
```

## Performance Testing with JMeter

1. Install Apache JMeter
2. Open the `jmeter-test-plan.jmx` file
3. Run the test plan to compare performance between optimized and unoptimized containers

## Key Optimization Techniques Demonstrated

1. **Base Image Selection**: Using Alpine-based images for smaller footprint
2. **Resource Constraints**: Setting appropriate CPU and memory limits
3. **Production Dependencies**: Using `npm ci --only=production` to reduce image size
4. **Non-root User**: Running containers with least privilege
5. **Memory Management**: Setting Node.js memory limits
6. **Healthchecks**: Adding container health monitoring
7. **Caching**: Implementing response caching for improved performance
8. **Compression**: Using gzip compression for HTTP responses

## License

MIT
