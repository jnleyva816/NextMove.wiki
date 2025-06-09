package com.jnleyva.nextmove_backend.service;

import com.jnleyva.nextmove_backend.model.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserRequest;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.stereotype.Service;

@Service
public class CustomOidcUserService extends OidcUserService {
    
    private static final Logger logger = LoggerFactory.getLogger(CustomOidcUserService.class);
    
    @Autowired
    private CustomOAuth2UserService customOAuth2UserService;

    @Override
    public OidcUser loadUser(OidcUserRequest userRequest) throws OAuth2AuthenticationException {
        logger.info("=== Starting OIDC user loading process ===");
        
        OidcUser oidcUser = super.loadUser(userRequest);
        
        try {
            return processOidcUser(userRequest, oidcUser);
        } catch (Exception ex) {
            logger.error("Error processing OIDC user: {}", ex.getMessage(), ex);
            throw new OAuth2AuthenticationException("OIDC authentication failed");
        }
    }
    
    private OidcUser processOidcUser(OidcUserRequest userRequest, OidcUser oidcUser) {
        String registrationId = userRequest.getClientRegistration().getRegistrationId();
        String providerId = oidcUser.getSubject();
        String email = oidcUser.getEmail();
        String name = oidcUser.getFullName();
        String picture = oidcUser.getPicture();
        
        logger.info("Processing OIDC user - Provider: {}, Email: {}, Name: {}", 
                   registrationId, email, name);
        logger.debug("OIDC user attributes: {}", oidcUser.getAttributes());
        
        if (email == null || email.isEmpty()) {
            logger.error("Email not available from OIDC provider. Available attributes: {}", oidcUser.getAttributes().keySet());
            throw new OAuth2AuthenticationException("Email not available from OIDC provider");
        }
        
        // Use the same processing logic as OAuth2UserService via reflection/method call
        User user = customOAuth2UserService.processUserAuthenticationPublic(registrationId, providerId, email, name, picture);
        
        logger.info("OIDC user processing completed successfully for: {}", user.getUsername());
        return new CustomOidcUser(oidcUser, user);
    }
} 