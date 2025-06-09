package com.jnleyva.nextmove_backend.filter;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.jnleyva.nextmove_backend.service.JwtService;
import com.jnleyva.nextmove_backend.service.TokenBlacklistService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.lang.NonNull;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;

import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

@Component
public class JwtFilter extends OncePerRequestFilter {
    private static final Logger logger = LoggerFactory.getLogger(JwtFilter.class);

    @Autowired
    private JwtService jwtService;
    
    @Autowired
    private UserDetailsService userDetailsService;

    @Autowired
    private TokenBlacklistService tokenBlacklistService;

    @Autowired
    private ObjectMapper objectMapper;

    private void sendErrorResponse(HttpServletResponse response, String message, HttpStatus status) throws IOException {
        Map<String, String> error = new HashMap<>();
        error.put("message", message);
        
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        objectMapper.writeValue(response.getWriter(), error);
        logger.debug("Sending error response: {} with status: {}", message, status);
    }

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request, @NonNull HttpServletResponse response, @NonNull FilterChain filterChain) throws ServletException, IOException {
        final String requestURI = request.getRequestURI();
        logger.debug("Processing request: {} {}", request.getMethod(), requestURI);

        // Skip JWT processing for OAuth2 endpoints
        if (requestURI.startsWith("/oauth2/") || 
            requestURI.startsWith("/login/oauth2/") ||
            requestURI.startsWith("/api/auth/oauth2/")) {
            logger.debug("Skipping JWT filter for OAuth2 endpoint: {}", requestURI);
            filterChain.doFilter(request, response);
            return;
        }

        final String authorizationHeader = request.getHeader("Authorization");
        
        String username = null;
        String jwtToken = null;
        SecurityContext securityContext = SecurityContextHolder.getContext();
        Authentication currentAuth = securityContext.getAuthentication();
        
        logger.debug("Current SecurityContext authentication: {}", currentAuth);

        try {
            if (authorizationHeader != null && authorizationHeader.startsWith("Bearer ")) {
                jwtToken = authorizationHeader.substring(7);
                logger.debug("Extracted JWT token from Authorization header (first 10 chars): {}...", 
                    jwtToken.substring(0, Math.min(10, jwtToken.length())));
                
                if (tokenBlacklistService.isBlacklisted(jwtToken)) {
                    logger.warn("Token is blacklisted");
                    SecurityContextHolder.clearContext();
                    sendErrorResponse(response, "Token has been revoked", HttpStatus.UNAUTHORIZED);
                    return;
                }
                
                username = jwtService.extractUsername(jwtToken);
                logger.debug("Extracted username from JWT: {}", username);
            } else {
                logger.debug("No Bearer token found, proceeding with filter chain");
            }
        } catch (Exception e) {
            logger.error("Error processing JWT token: {}", e.getMessage());
            SecurityContextHolder.clearContext();
            sendErrorResponse(response, "Invalid token", HttpStatus.UNAUTHORIZED);
            return;
        }

        try {
            if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                logger.debug("Loading user details for username: {}", username);
                UserDetails userDetails = this.userDetailsService.loadUserByUsername(username);
                logger.debug("User details loaded - Username: {}, Authorities: {}, Account non-locked: {}", 
                    userDetails.getUsername(), 
                    userDetails.getAuthorities(),
                    userDetails.isAccountNonLocked());
                
                boolean isTokenValid = jwtService.validateToken(jwtToken, userDetails);
                logger.debug("Token validation result: {}", isTokenValid);
                
                if (isTokenValid) {
                    UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                            userDetails, null, userDetails.getAuthorities());
                    authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    
                    SecurityContextHolder.getContext().setAuthentication(authToken);
                    logger.debug("Authentication set in SecurityContext - Username: {}, Authorities: {}", 
                        username, userDetails.getAuthorities());
                } else {
                    logger.warn("Token validation failed for user: {}", username);
                    SecurityContextHolder.clearContext();
                    logger.debug("Security context cleared due to invalid token");
                    sendErrorResponse(response, "Invalid token", HttpStatus.UNAUTHORIZED);
                    return;
                }
            } else {
                logger.debug("Skipping authentication - Username null: {}, Existing auth: {}", 
                    username == null,
                    SecurityContextHolder.getContext().getAuthentication() != null);
            }
        } catch (Exception e) {
            logger.error("Error during authentication: {}", e.getMessage(), e);
            SecurityContextHolder.clearContext();
            sendErrorResponse(response, "Authentication failed", HttpStatus.UNAUTHORIZED);
            return;
        }

        filterChain.doFilter(request, response);
    }
}