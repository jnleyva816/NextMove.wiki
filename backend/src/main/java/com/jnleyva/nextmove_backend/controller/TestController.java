package com.jnleyva.nextmove_backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.http.ResponseEntity;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.net.InetAddress;
import java.util.HashMap;
import java.util.Map;

@RestController
public class TestController {
    private static final Logger logger = LoggerFactory.getLogger(TestController.class);

    @GetMapping("/test")
    public ResponseEntity<String> test() {
        logger.info("Test endpoint accessed");
        return ResponseEntity.ok("Test endpoint is working!");
    }
    
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        logger.info("Health endpoint accessed");
        Map<String, Object> healthStatus = new HashMap<>();
        healthStatus.put("status", "UP");
        healthStatus.put("service", "nextmove-backend");
        healthStatus.put("timestamp", System.currentTimeMillis());
        return ResponseEntity.ok(healthStatus);
    }

    @GetMapping("/api/connectivity-test")
    public ResponseEntity<Map<String, Object>> connectivityTest() {
        logger.info("Connectivity test endpoint accessed");
        Map<String, Object> response = new HashMap<>();
        
        try {
            InetAddress localHost = InetAddress.getLocalHost();
            response.put("hostname", localHost.getHostName());
            response.put("hostAddress", localHost.getHostAddress());
            response.put("status", "CONNECTED");
            response.put("message", "Backend is accessible from Docker network");
            response.put("timestamp", System.currentTimeMillis());
            
            logger.info("Connectivity test successful from {}", localHost.getHostAddress());
        } catch (Exception e) {
            response.put("status", "ERROR");
            response.put("message", "Error getting network info: " + e.getMessage());
            response.put("timestamp", System.currentTimeMillis());
            
            logger.error("Connectivity test failed: {}", e.getMessage());
        }
        
        return ResponseEntity.ok(response);
    }
} 