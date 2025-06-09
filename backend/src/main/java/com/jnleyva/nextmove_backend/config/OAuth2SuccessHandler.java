package com.jnleyva.nextmove_backend.config;

import com.jnleyva.nextmove_backend.service.CustomOAuth2User;
import com.jnleyva.nextmove_backend.service.CustomOidcUser;
import com.jnleyva.nextmove_backend.service.JwtService;
import com.jnleyva.nextmove_backend.service.MyUserDetailsService;
import com.jnleyva.nextmove_backend.model.User;
import com.jnleyva.nextmove_backend.repository.UserRepository;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Component
public class OAuth2SuccessHandler extends SimpleUrlAuthenticationSuccessHandler {
    
    private static final Logger logger = LoggerFactory.getLogger(OAuth2SuccessHandler.class);
    
    @Autowired
    private JwtService jwtService;
    
    @Autowired
    private MyUserDetailsService userDetailsService;
    
    @Autowired
    private UserRepository userRepository;
    
    @Value("${app.base-url:http://localhost:5173}")
    private String frontendUrl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                      Authentication authentication) throws IOException, ServletException {
        
        logger.info("=== OAuth2 authentication success ===");
        
        try {
            final String username;
            final String email;
            
            // Handle both CustomOAuth2User and DefaultOidcUser
            Object principal = authentication.getPrincipal();
            logger.info("OAuth2 principal type: {}", principal.getClass().getName());
            
            if (principal instanceof CustomOAuth2User) {
                CustomOAuth2User oauth2User = (CustomOAuth2User) principal;
                username = oauth2User.getUser().getUsername();
                email = oauth2User.getUser().getEmail();
                logger.info("Using CustomOAuth2User - Username: {}, Email: {}", username, email);
            } else if (principal instanceof CustomOidcUser) {
                CustomOidcUser oidcUser = (CustomOidcUser) principal;
                username = oidcUser.getUser().getUsername();
                email = oidcUser.getUser().getEmail();
                logger.info("Using CustomOidcUser - Username: {}, Email: {}", username, email);
            } else if (principal instanceof OidcUser) {
                OidcUser oidcUser = (OidcUser) principal;
                email = oidcUser.getEmail();
                logger.info("Using OidcUser - Email: {}", email);
                
                // Find user by email since OIDC user doesn't have our custom user info
                User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("User not found after OAuth2 authentication: " + email));
                username = user.getUsername();
                logger.info("Found user by email - Username: {}", username);
            } else if (principal instanceof OAuth2User) {
                OAuth2User oauth2User = (OAuth2User) principal;
                email = oauth2User.getAttribute("email");
                logger.info("Using OAuth2User - Email: {}", email);
                
                // Find user by email
                User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("User not found after OAuth2 authentication: " + email));
                username = user.getUsername();
                logger.info("Found user by email - Username: {}", username);
            } else {
                throw new RuntimeException("Unsupported principal type: " + principal.getClass().getName());
            }
            
            logger.info("Generating JWT token for OAuth2 user: {}", username);
            
            // Load UserDetails for JWT generation
            UserDetails userDetails = userDetailsService.loadUserByUsername(username);
            String token = jwtService.generateToken(userDetails);
            
            // Check if this is an OAuth user who needs to set up a password
            User userToCheck = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
            
            if (!userToCheck.isPasswordSetupCompleted() && userToCheck.getOauthProvider() != null && !"LOCAL".equals(userToCheck.getOauthProvider())) {
                // OAuth user needs to set up password - redirect to password setup
                String redirectUrl = frontendUrl + "/auth/oauth2/password-setup?token=" + 
                    URLEncoder.encode(token, StandardCharsets.UTF_8);
                
                logger.info("Redirecting OAuth2 user to password setup: {}", username);
                response.sendRedirect(redirectUrl);
            } else {
                // User already has password setup completed - redirect to success page
                String redirectUrl = frontendUrl + "/auth/oauth2/success?token=" + 
                    URLEncoder.encode(token, StandardCharsets.UTF_8);
                
                logger.info("Redirecting OAuth2 user to success page: {}", username);
                response.sendRedirect(redirectUrl);
            }
            
        } catch (Exception e) {
            logger.error("Error handling OAuth2 success: {}", e.getMessage(), e);
            String errorUrl = frontendUrl + "/auth/oauth2/error?message=" + 
                URLEncoder.encode("Authentication processing failed", StandardCharsets.UTF_8);
            response.sendRedirect(errorUrl);
        }
    }
} 