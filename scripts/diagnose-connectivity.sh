#!/bin/bash

echo "=== NextMove Connectivity Diagnostic ==="
echo "Running on: $(date)"
echo

# Check if containers are running
echo "1. Checking container status..."
sudo docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}" 2>/dev/null || docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
echo

# Check network connectivity
echo "2. Checking Docker network..."
sudo docker network ls | grep nextmove 2>/dev/null || docker network ls | grep nextmove
echo

# Inspect network details
echo "3. Network inspection..."
sudo docker network inspect NextMove_nextmove-network --format='{{range .Containers}}{{.Name}}: {{.IPv4Address}}{{"\n"}}{{end}}' 2>/dev/null || docker network inspect NextMove_nextmove-network --format='{{range .Containers}}{{.Name}}: {{.IPv4Address}}{{"\n"}}{{end}}' 2>/dev/null || echo "Could not inspect network"
echo

# Test backend health from within the network
echo "4. Testing backend health internally..."
sudo docker exec nextmove-frontend curl -s http://backend:8080/actuator/health 2>/dev/null || docker exec nextmove-frontend curl -s http://backend:8080/actuator/health 2>/dev/null || echo "Backend not accessible from frontend container"
echo

# Test the new connectivity endpoint
echo "5. Testing connectivity endpoint internally..."
sudo docker exec nextmove-frontend curl -s http://backend:8080/api/connectivity-test 2>/dev/null || docker exec nextmove-frontend curl -s http://backend:8080/api/connectivity-test 2>/dev/null || echo "Connectivity endpoint not accessible"
echo

# Test frontend nginx proxy
echo "6. Testing frontend proxy to backend..."
sudo docker exec nextmove-frontend curl -s http://localhost:80/debug/backend 2>/dev/null || docker exec nextmove-frontend curl -s http://localhost:80/debug/backend 2>/dev/null || echo "Nginx proxy not working"
echo

# Test API proxy specifically
echo "7. Testing API proxy from frontend container..."
sudo docker exec nextmove-frontend curl -s http://localhost:80/api/actuator/health 2>/dev/null || docker exec nextmove-frontend curl -s http://localhost:80/api/actuator/health 2>/dev/null || echo "API proxy not working"
echo

# Test new connectivity endpoint through proxy
echo "8. Testing connectivity endpoint through proxy..."
sudo docker exec nextmove-frontend curl -s http://localhost:80/api/connectivity-test 2>/dev/null || docker exec nextmove-frontend curl -s http://localhost:80/api/connectivity-test 2>/dev/null || echo "Connectivity endpoint proxy not working"
echo

# Check external connectivity
echo "9. Testing external connectivity..."
echo "Frontend: http://localhost:3000"
curl -s -I http://localhost:3000 | head -1 || echo "Frontend not accessible externally"
echo

echo "Backend: http://localhost:8080"
curl -s -I http://localhost:8080/actuator/health | head -1 || echo "Backend not accessible externally"
echo

echo "API through frontend proxy: http://localhost:3000/api/actuator/health"
curl -s -I http://localhost:3000/api/actuator/health | head -1 || echo "API proxy not working externally"
echo

echo "Connectivity test through frontend: http://localhost:3000/api/connectivity-test"
curl -s http://localhost:3000/api/connectivity-test || echo "Connectivity test not working externally"
echo

# Check backend container network configuration
echo "10. Backend container network details..."
sudo docker exec nextmove-backend ip addr show 2>/dev/null || docker exec nextmove-backend ip addr show 2>/dev/null || echo "Could not get container IP details"
echo

# Check logs for errors
echo "11. Recent error logs..."
echo "Frontend errors:"
sudo docker logs nextmove-frontend 2>&1 | grep -i error | tail -5 2>/dev/null || docker logs nextmove-frontend 2>&1 | grep -i error | tail -5
echo

echo "Backend errors:"
sudo docker logs nextmove-backend 2>&1 | grep -i error | tail -5 2>/dev/null || docker logs nextmove-backend 2>&1 | grep -i error | tail -5
echo

echo "Frontend nginx access logs (last 10):"
sudo docker logs nextmove-frontend 2>&1 | tail -10 2>/dev/null || docker logs nextmove-frontend 2>&1 | tail -10
echo

echo "=== Diagnostic Complete ==="
echo "If you're still having issues, please check:"
echo "1. Server firewall allows ports 3000 and 8080"
echo "2. Docker daemon is running properly"
echo "3. Containers have proper network connectivity"
echo "4. CORS settings are configured correctly"
echo "5. Try accessing: http://YOUR_SERVER_IP:3000"
echo "6. Backend should bind to 0.0.0.0:8080 inside container" 