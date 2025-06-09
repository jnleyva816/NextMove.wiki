package com.jnleyva.nextmove_backend.service;

import com.jnleyva.nextmove_backend.model.User;
import com.jnleyva.nextmove_backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.Collection;
import java.util.Collections;
import java.util.Optional;

@Service  //  <---  VERY IMPORTANT:  This makes it a Spring bean
public class MyUserDetailsService implements UserDetailsService {
    private static final Logger logger = LoggerFactory.getLogger(MyUserDetailsService.class);

    @Autowired
    private UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        logger.info("=== Loading user details for username: {} ===", username);
        
        if (username == null || username.trim().isEmpty()) {
            logger.error("Username is null or empty");
            throw new UsernameNotFoundException("Username cannot be null or empty");
        }

        Optional<User> userOptional = userRepository.findByUsername(username.trim());
        if (userOptional.isEmpty()) {
            logger.warn("User not found with username: {}", username);
            throw new UsernameNotFoundException("User not found with username: " + username);
        }

        User user = userOptional.get();
        
        // Check if user has password (local authentication) or OAuth provider (OAuth authentication)
        boolean hasPassword = user.getPassword() != null && !user.getPassword().trim().isEmpty();
        boolean isOAuthUser = user.getOauthProvider() != null && !user.getOauthProvider().trim().isEmpty();
        
        if (!hasPassword && !isOAuthUser) {
            logger.warn("User {} has no password and no OAuth provider set - may be incomplete user data", username);
            // Instead of throwing an exception, create a disabled user
            // This prevents OAuth2 flows from being blocked
            Collection<? extends GrantedAuthority> authorities = Collections.emptyList();
            return new org.springframework.security.core.userdetails.User(
                username, 
                "", // empty password
                false, // enabled = false
                true, // accountNonExpired
                true, // credentialsNonExpired
                true, // accountNonLocked
                authorities
            );
        }

        logger.debug("Found user: {} with role: {} (OAuth: {}, Local: {})", 
                    username, user.getRole(), isOAuthUser, hasPassword);

        Collection<? extends GrantedAuthority> authorities = getAuthorities(user);
        logger.debug("User authorities: {}", authorities);

        // Create UserDetails with the encoded password from the database (or placeholder for OAuth users)
        String passwordForUserDetails = hasPassword ? user.getPassword() : "";
        
        return new org.springframework.security.core.userdetails.User(
            username, 
            passwordForUserDetails,
            true, // enabled
            true, // accountNonExpired
            true, // credentialsNonExpired
            !user.isAccountLocked(), // accountNonLocked
            authorities
        );
    }

    private Collection<? extends GrantedAuthority> getAuthorities(User user) {
        if (user.getRole() == null || user.getRole().trim().isEmpty()) {
            logger.warn("User {} has no role assigned, defaulting to ROLE_USER", user.getUsername());
            return Collections.singleton(new SimpleGrantedAuthority("ROLE_USER"));
        }
        return Collections.singleton(new SimpleGrantedAuthority(user.getRole()));
    }
}