package com.jnleyva.nextmove_backend.service;

import com.jnleyva.nextmove_backend.model.User;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.core.oidc.OidcIdToken;
import org.springframework.security.oauth2.core.oidc.OidcUserInfo;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;

import java.util.Collection;
import java.util.Collections;
import java.util.Map;

public class CustomOidcUser implements OidcUser {
    
    private OidcUser oidcUser;
    private User user;
    
    public CustomOidcUser(OidcUser oidcUser, User user) {
        this.oidcUser = oidcUser;
        this.user = user;
    }
    
    @Override
    public Map<String, Object> getClaims() {
        return oidcUser.getClaims();
    }
    
    @Override
    public OidcUserInfo getUserInfo() {
        return oidcUser.getUserInfo();
    }
    
    @Override
    public OidcIdToken getIdToken() {
        return oidcUser.getIdToken();
    }
    
    @Override
    public Map<String, Object> getAttributes() {
        return oidcUser.getAttributes();
    }
    
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return Collections.singletonList(new SimpleGrantedAuthority(user.getRole()));
    }
    
    @Override
    public String getName() {
        // Return our user's username instead of OIDC provider's name
        return user.getUsername();
    }
    
    public User getUser() {
        return user;
    }
    
    public String getEmail() {
        return user.getEmail();
    }
    
    public Long getId() {
        return user.getId();
    }
} 