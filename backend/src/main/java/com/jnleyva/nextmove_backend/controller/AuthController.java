package com.jnleyva.nextmove_backend.controller;

import com.jnleyva.nextmove_backend.service.CustomOAuth2User;
import com.jnleyva.nextmove_backend.service.JwtService;
import com.jnleyva.nextmove_backend.service.MyUserDetailsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    
    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);
    
    @Autowired
    private JwtService jwtService;
    
    @Autowired
    private MyUserDetailsService userDetailsService;

    @GetMapping("/oauth2/token")
    public ResponseEntity<?> getOAuth2Token(Authentication authentication) {
        logger.info("=== Getting OAuth2 token for authenticated user ===");
        
        try {
            if (authentication == null || !authentication.isAuthenticated()) {
                logger.warn("No authenticated user found");
                return ResponseEntity.status(401).body(Map.of("error", "Not authenticated"));
            }
            
            String username;
            if (authentication.getPrincipal() instanceof CustomOAuth2User) {
                CustomOAuth2User oauth2User = (CustomOAuth2User) authentication.getPrincipal();
                username = oauth2User.getUser().getUsername();
                logger.info("Processing OAuth2 user: {}", username);
            } else {
                username = authentication.getName();
                logger.info("Processing regular user: {}", username);
            }
            
            // Load UserDetails for JWT generation
            UserDetails userDetails = userDetailsService.loadUserByUsername(username);
            String token = jwtService.generateToken(userDetails);
            
            logger.info("JWT token generated successfully for user: {}", username);
            
            Map<String, Object> response = new HashMap<>();
            response.put("token", token);
            response.put("username", username);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            logger.error("Error generating OAuth2 token: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body(Map.of("error", "Token generation failed"));
        }
    }
    
    @GetMapping("/oauth2/user")
    public ResponseEntity<?> getOAuth2User(Authentication authentication) {
        logger.info("=== Getting OAuth2 user info ===");
        
        try {
            if (authentication == null || !authentication.isAuthenticated()) {
                logger.warn("No authenticated user found");
                return ResponseEntity.status(401).body(Map.of("error", "Not authenticated"));
            }
            
            if (authentication.getPrincipal() instanceof CustomOAuth2User) {
                CustomOAuth2User oauth2User = (CustomOAuth2User) authentication.getPrincipal();
                Map<String, Object> userInfo = new HashMap<>();
                userInfo.put("id", oauth2User.getUser().getId());
                userInfo.put("username", oauth2User.getUser().getUsername());
                userInfo.put("email", oauth2User.getUser().getEmail());
                userInfo.put("role", oauth2User.getUser().getRole());
                userInfo.put("provider", oauth2User.getUser().getOauthProvider());
                userInfo.put("profileImageUrl", oauth2User.getUser().getProfileImageUrl());
                
                return ResponseEntity.ok(userInfo);
            } else {
                return ResponseEntity.status(400).body(Map.of("error", "Not an OAuth2 user"));
            }
            
        } catch (Exception e) {
            logger.error("Error getting OAuth2 user info: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body(Map.of("error", "Failed to get user info"));
        }
    }

    @GetMapping("/oauth2/debug")
    public ResponseEntity<?> debugOAuth2Config() {
        logger.info("=== OAuth2 Debug Configuration Check ===");
        
        try {
            Map<String, Object> debugInfo = new HashMap<>();
            debugInfo.put("timestamp", System.currentTimeMillis());
            debugInfo.put("jwtServiceLoaded", jwtService != null);
            debugInfo.put("userDetailsServiceLoaded", userDetailsService != null);
            
            // Test JWT generation
            try {
                UserDetails testUser = org.springframework.security.core.userdetails.User.builder()
                    .username("test")
                    .password("test")
                    .roles("USER")
                    .build();
                String testToken = jwtService.generateToken(testUser);
                debugInfo.put("jwtGenerationWorking", testToken != null && !testToken.isEmpty());
            } catch (Exception e) {
                debugInfo.put("jwtGenerationError", e.getMessage());
            }
            
            return ResponseEntity.ok(debugInfo);
            
        } catch (Exception e) {
            logger.error("Error in OAuth2 debug: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body(Map.of("error", "Debug failed: " + e.getMessage()));
        }
    }
} 