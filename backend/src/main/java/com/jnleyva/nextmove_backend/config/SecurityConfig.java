package com.jnleyva.nextmove_backend.config;

import com.jnleyva.nextmove_backend.filter.JwtFilter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.client.web.AuthorizationRequestRepository;
import org.springframework.security.oauth2.client.web.HttpSessionOAuth2AuthorizationRequestRepository;
import org.springframework.security.oauth2.core.endpoint.OAuth2AuthorizationRequest;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.cors.CorsConfiguration;
import java.util.Arrays;
import org.springframework.beans.factory.annotation.Value;

import com.jnleyva.nextmove_backend.service.CustomOAuth2UserService;
import com.jnleyva.nextmove_backend.service.CustomOidcUserService;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {
    private static final Logger logger = LoggerFactory.getLogger(SecurityConfig.class);
    // Use a fixed strength for all password encoding - very important!
    private static final int BCRYPT_STRENGTH = 10;

    @Autowired
    private JwtFilter jwtFilter;
    
    @Autowired
    private UserDetailsService userDetailsService;

    @Autowired
    private CustomOAuth2UserService customOAuth2UserService;

    @Autowired
    private CustomOidcUserService customOidcUserService;

    @Autowired
    private OAuth2SuccessHandler oauth2SuccessHandler;

    @Value("${app.base-url:http://localhost:5173}")
    private String frontendUrl;

    @Bean
    @Primary
    public PasswordEncoder passwordEncoder() {
        logger.info("Creating BCryptPasswordEncoder with strength: {}", BCRYPT_STRENGTH);
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(BCRYPT_STRENGTH);
        // Test the encoder
        String testPassword = "test";
        String encoded = encoder.encode(testPassword);
        boolean matches = encoder.matches(testPassword, encoded);
        logger.debug("Password encoder test - encoded length: {}, matches: {}", encoded.length(), matches);
        return encoder;
    }

    /**
     * Authorization request repository for OAuth2 flow.
     * This ensures that authorization requests are properly stored and retrieved
     * to prevent "authorization_request_not_found" errors.
     */
    @Bean
    public AuthorizationRequestRepository<OAuth2AuthorizationRequest> authorizationRequestRepository() {
        logger.info("Configuring OAuth2 authorization request repository with enhanced logging");
        
        // Create a custom repository with logging for debugging
        return new AuthorizationRequestRepository<OAuth2AuthorizationRequest>() {
            private final HttpSessionOAuth2AuthorizationRequestRepository delegate = 
                new HttpSessionOAuth2AuthorizationRequestRepository();
            
            @Override
            public OAuth2AuthorizationRequest loadAuthorizationRequest(
                    jakarta.servlet.http.HttpServletRequest request) {
                OAuth2AuthorizationRequest authRequest = delegate.loadAuthorizationRequest(request);
                logger.debug("Loading authorization request - State: {}, Found: {}", 
                           request.getParameter("state"), authRequest != null);
                if (authRequest != null) {
                    logger.debug("Authorization request details - Client ID: {}, Redirect URI: {}", 
                               authRequest.getClientId(), authRequest.getRedirectUri());
                }
                return authRequest;
            }
            
            @Override
            public void saveAuthorizationRequest(OAuth2AuthorizationRequest authorizationRequest,
                    jakarta.servlet.http.HttpServletRequest request,
                    jakarta.servlet.http.HttpServletResponse response) {
                if (authorizationRequest != null) {
                    logger.debug("Saving authorization request - State: {}, Client ID: {}", 
                               authorizationRequest.getState(), authorizationRequest.getClientId());
                } else {
                    logger.debug("Removing authorization request from session");
                }
                delegate.saveAuthorizationRequest(authorizationRequest, request, response);
            }
            
            @Override
            public OAuth2AuthorizationRequest removeAuthorizationRequest(
                    jakarta.servlet.http.HttpServletRequest request,
                    jakarta.servlet.http.HttpServletResponse response) {
                OAuth2AuthorizationRequest authRequest = delegate.removeAuthorizationRequest(request, response);
                logger.debug("Removing authorization request - State: {}, Found: {}", 
                           request.getParameter("state"), authRequest != null);
                return authRequest;
            }
        };
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.configurationSource(request -> {
                CorsConfiguration config = new CorsConfiguration();
                config.setAllowedOriginPatterns(Arrays.asList("*")); // Use patterns for server deployment
                config.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
                config.setAllowedHeaders(Arrays.asList("*"));
                config.setExposedHeaders(Arrays.asList("Authorization"));
                config.setAllowCredentials(true); // Enable credentials for server deployment
                config.setMaxAge(3600L);
                return config;
            }))
            .sessionManagement(session -> session
                // Use STATELESS for API endpoints but IF_REQUIRED for OAuth2 flow
                .sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED)
                .maximumSessions(10) // Allow multiple sessions for OAuth2 flows
                .maxSessionsPreventsLogin(false)
            )
            .authorizeHttpRequests(auth -> auth
                // Public endpoints
                .requestMatchers("/api/users/login", "/api/users/register", "/api/users/token").permitAll()
                // Newsletter endpoints (public access)
                .requestMatchers("/api/newsletter/subscribe", "/api/newsletter/unsubscribe").permitAll()
                // Debug endpoints (allow for testing)
                .requestMatchers("/api/debug/**").permitAll()
                // Job parsing endpoints (allow for testing)
                .requestMatchers("/api/job-parsing/**").permitAll()
                // Static resources (HTML, CSS, JS, images, etc.)
                .requestMatchers("/", "/index.html", "/url-tester.html", "/static/**", "/css/**", "/js/**", "/images/**", "/favicon.ico").permitAll()
                // WebJars (if using any)
                .requestMatchers("/webjars/**").permitAll()
                // Actuator endpoints (if enabled)
                .requestMatchers("/actuator/**").permitAll()
                // OAuth2 endpoints
                .requestMatchers("/oauth2/**", "/login/oauth2/**", "/api/auth/oauth2/**").permitAll()
                // Admin endpoints - require ADMIN role
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                // Newsletter admin endpoints - require ADMIN role  
                .requestMatchers("/api/newsletter/stats", "/api/newsletter/send").hasRole("ADMIN")
                // Protected endpoints
                .requestMatchers("/api/applications/**").authenticated()
                .requestMatchers("/api/users/**").authenticated()
                // Default: require authentication
                .anyRequest().authenticated()
            )
            .oauth2Login(oauth2 -> oauth2
                .authorizationEndpoint(authorization -> authorization
                    .baseUri("/oauth2/authorization")
                    .authorizationRequestRepository(authorizationRequestRepository())
                )
                .redirectionEndpoint(redirection -> redirection
                    .baseUri("/login/oauth2/code/*")
                )
                .userInfoEndpoint(userInfo -> userInfo
                    .userService(customOAuth2UserService)
                    .oidcUserService(customOidcUserService)
                )
                .successHandler(oauth2SuccessHandler)
                .failureHandler((request, response, exception) -> {
                    logger.error("OAuth2 authentication failed: {}", exception.getMessage(), exception);
                    // Use configurable frontend URL instead of hardcoded one
                    response.sendRedirect(frontendUrl + "/auth/oauth2/error");
                })
            )
            .authenticationProvider(authenticationProvider())
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        logger.info("Security configuration initialized with OAuth2 authorization request repository");
        return http.build();
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        // Using the new approach recommended for Spring Boot 3.5+
        // Create a ProviderManager with custom authentication logic
        return new AuthenticationProvider() {
            @Override
            public Authentication authenticate(Authentication authentication) throws AuthenticationException {
                
                String username = authentication.getName();
                String password = authentication.getCredentials().toString();
                
                logger.debug("Authentication attempt for user: {}", username);
                
                try {
                    // Load user details
                    UserDetails userDetails = userDetailsService.loadUserByUsername(username);
                    
                    // Check password
                    if (passwordEncoder().matches(password, userDetails.getPassword())) {
                        logger.debug("Authentication successful for user: {}", username);
                        return new UsernamePasswordAuthenticationToken(
                            userDetails, null, userDetails.getAuthorities());
                    } else {
                        logger.debug("Authentication failed for user: {} - invalid password", username);
                        throw new BadCredentialsException("Invalid credentials");
                    }
                } catch (UsernameNotFoundException e) {
                    logger.debug("Authentication failed for user: {} - user not found", username);
                    throw new BadCredentialsException("Invalid credentials");
                }
            }

            @Override
            public boolean supports(Class<?> authentication) {
                return UsernamePasswordAuthenticationToken.class.isAssignableFrom(authentication);
            }
        };
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        logger.info("Authentication manager initialized");
        return config.getAuthenticationManager();
    }
}
