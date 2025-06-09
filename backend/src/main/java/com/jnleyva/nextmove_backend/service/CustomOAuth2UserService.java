package com.jnleyva.nextmove_backend.service;

import com.jnleyva.nextmove_backend.model.User;
import com.jnleyva.nextmove_backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class CustomOAuth2UserService extends DefaultOAuth2UserService {
    
    private static final Logger logger = LoggerFactory.getLogger(CustomOAuth2UserService.class);
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private UserProfileService userProfileService;
    
    @Autowired
    private UserEmailService userEmailService;

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        logger.info("=== Starting OAuth2 user loading process ===");
        
        OAuth2User oauth2User = super.loadUser(userRequest);
        
        try {
            return processOAuth2User(userRequest, oauth2User);
        } catch (Exception ex) {
            logger.error("Error processing OAuth2 user: {}", ex.getMessage(), ex);
            throw new OAuth2AuthenticationException("OAuth2 authentication failed");
        }
    }
    
    private OAuth2User processOAuth2User(OAuth2UserRequest userRequest, OAuth2User oauth2User) {
        String registrationId = userRequest.getClientRegistration().getRegistrationId();
        String providerId = oauth2User.getAttribute("sub");
        String email = oauth2User.getAttribute("email");
        String name = oauth2User.getAttribute("name");
        String picture = oauth2User.getAttribute("picture");
        
        logger.info("Processing OAuth2 user - Provider: {}, Email: {}, Name: {}", 
                   registrationId, email, name);
        logger.debug("OAuth2 user attributes: {}", oauth2User.getAttributes());
        
        if (email == null || email.isEmpty()) {
            logger.error("Email not available from OAuth2 provider. Available attributes: {}", oauth2User.getAttributes().keySet());
            throw new OAuth2AuthenticationException("Email not available from OAuth2 provider");
        }
        
        User user = processUserAuthentication(registrationId, providerId, email, name, picture);
        
        logger.info("OAuth2 user processing completed successfully for: {}", user.getUsername());
        return new CustomOAuth2User(oauth2User, user);
    }
    
    /**
     * Common user processing logic for both OAuth2 and OIDC
     */
    public User processUserAuthenticationPublic(String registrationId, String providerId, String email, String name, String picture) {
        return processUserAuthentication(registrationId, providerId, email, name, picture);
    }
    
    /**
     * Common user processing logic for both OAuth2 and OIDC
     */
    private User processUserAuthentication(String registrationId, String providerId, String email, String name, String picture) {
        // First, check if this specific OAuth provider/user combination exists
        Optional<User> userOptional = userRepository.findByOauthProviderAndOauthProviderId(
            registrationId.toUpperCase(), providerId);
        
        User user;
        if (userOptional.isPresent()) {
            // Existing OAuth user - update login info
            user = userOptional.get();
            logger.info("Found existing OAuth2 user: {} (ID: {})", user.getUsername(), user.getId());
            user.setLastLogin(LocalDateTime.now());
            user.setProfileImageUrl(picture);
            try {
                user = userRepository.save(user);
                logger.info("Updated existing OAuth2 user: {}", user.getUsername());
            } catch (Exception e) {
                logger.error("Failed to update existing OAuth2 user: {}", e.getMessage(), e);
                throw new OAuth2AuthenticationException("Failed to update user information");
            }
        } else {
            // Check if user exists with same email (potential account linking scenario)
            logger.debug("Checking for existing user with email: {}", email);
            Optional<User> existingEmailUser = userRepository.findByEmail(email);
            
            if (existingEmailUser.isPresent()) {
                User existingUser = existingEmailUser.get();
                logger.info("Found existing user with email: {} - Provider: {}", email, existingUser.getOauthProvider());
                
                // Check if this is a local account that can be linked to OAuth
                if (existingUser.getOauthProvider() == null || "LOCAL".equals(existingUser.getOauthProvider())) {
                    // Link local account to OAuth provider
                    logger.info("Linking local account {} to OAuth provider: {}", existingUser.getUsername(), registrationId);
                    user = linkLocalAccountToOAuth(existingUser, registrationId, providerId, picture);
                } else if (!registrationId.toUpperCase().equals(existingUser.getOauthProvider())) {
                    // User has an account with a different OAuth provider
                    logger.warn("User with email {} already exists with different provider: {} (attempting: {})", 
                               email, existingUser.getOauthProvider(), registrationId.toUpperCase());
                    throw new OAuth2AuthenticationException(
                        String.format("An account with this email already exists with %s. Please sign in using %s or use a different email.", 
                                    existingUser.getOauthProvider(), existingUser.getOauthProvider()));
                } else {
                    // This should not happen (same provider but different provider ID)
                    logger.error("Inconsistent state: same email and provider but different provider ID for email: {}", email);
                    throw new OAuth2AuthenticationException("Account verification failed. Please contact support.");
                }
            } else {
                // Create new user - no existing account with this email
                logger.info("Creating new OAuth2 user for email: {}", email);
                try {
                    user = registerNewUser(registrationId, providerId, email, name, picture);
                    logger.info("Created new OAuth2 user: {} (ID: {})", user.getUsername(), user.getId());
                } catch (Exception e) {
                    logger.error("Failed to create new OAuth2 user: {}", e.getMessage(), e);
                    throw new OAuth2AuthenticationException("Failed to create user account");
                }
            }
        }
        
        return user;
    }
    
    /**
     * Link a local account to an OAuth provider
     */
    private User linkLocalAccountToOAuth(User localUser, String provider, String providerId, String picture) {
        logger.info("Linking local account {} to OAuth provider: {}", localUser.getUsername(), provider);
        
        try {
            // Update local account with OAuth information
            localUser.setOauthProvider(provider.toUpperCase());
            localUser.setOauthProviderId(providerId);
            localUser.setProfileImageUrl(picture);
            localUser.setEmailVerified(true); // OAuth providers verify emails
            localUser.setLastLogin(LocalDateTime.now());
            
            User updatedUser = userRepository.save(localUser);
            logger.info("Successfully linked local account {} to OAuth provider: {}", 
                       updatedUser.getUsername(), provider);
            
            // Send account linking notification email
            try {
                userEmailService.sendAccountLinkedNotification(updatedUser, provider);
                logger.info("Account linking notification sent to: {}", updatedUser.getEmail());
            } catch (Exception e) {
                logger.warn("Failed to send account linking notification: {}", e.getMessage());
            }
            
            return updatedUser;
            
        } catch (Exception e) {
            logger.error("Failed to link local account to OAuth provider: {}", e.getMessage(), e);
            throw new OAuth2AuthenticationException("Failed to link account to OAuth provider");
        }
    }
    
    private User registerNewUser(String provider, String providerId, String email, String name, String picture) {
        // Generate username from email or name
        String username = generateUniqueUsername(email, name);
        
        User newUser = new User(username, email, "ROLE_USER", provider.toUpperCase(), providerId);
        newUser.setProfileImageUrl(picture);
        newUser.setEmailVerified(true); // OAuth providers have verified emails
        newUser.setLastLogin(LocalDateTime.now());
        
        User savedUser = userRepository.save(newUser);
        
        // Create empty profile
        try {
            userProfileService.createEmptyProfile(savedUser.getId());
            logger.info("Empty profile created for OAuth2 user: {}", savedUser.getUsername());
        } catch (Exception e) {
            logger.warn("Failed to create profile for OAuth2 user {}: {}", 
                       savedUser.getUsername(), e.getMessage());
        }
        
        // Send welcome email
        try {
            userEmailService.sendWelcomeEmail(savedUser);
            logger.info("Welcome email sent to OAuth2 user: {}", savedUser.getUsername());
        } catch (Exception e) {
            logger.warn("Failed to send welcome email to OAuth2 user {}: {}", 
                       savedUser.getUsername(), e.getMessage());
        }
        
        return savedUser;
    }
    
    private String generateUniqueUsername(String email, String name) {
        // Try email prefix first
        String baseUsername = email.split("@")[0];
        
        // If name is available and different, prefer it
        if (name != null && !name.trim().isEmpty()) {
            String nameUsername = name.toLowerCase()
                .replaceAll("[^a-zA-Z0-9]", "")
                .trim();
            if (!nameUsername.isEmpty() && nameUsername.length() >= 3) {
                baseUsername = nameUsername;
            }
        }
        
        // Ensure username is at least 3 characters
        if (baseUsername.length() < 3) {
            baseUsername = "user" + baseUsername;
        }
        
        String username = baseUsername;
        int counter = 1;
        
        // Find unique username
        while (userRepository.findByUsername(username).isPresent()) {
            username = baseUsername + counter;
            counter++;
        }
        
        return username;
    }
} 