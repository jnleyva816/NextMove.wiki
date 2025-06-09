package com.jnleyva.nextmove_backend.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
@Order(2) // Run after UserSchemaMigration
public class OAuth2SchemaMigration implements ApplicationRunner {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Override
    public void run(ApplicationArguments args) throws Exception {
        System.out.println("Checking and updating users table schema for OAuth2...");
        
        try {
            // Add OAuth2 columns
            System.out.println("Adding OAuth2 columns to users table...");
            
            executeUpdateSafely("ALTER TABLE users ADD COLUMN IF NOT EXISTS oauth_provider VARCHAR(50)");
            executeUpdateSafely("ALTER TABLE users ADD COLUMN IF NOT EXISTS oauth_provider_id VARCHAR(255)");
            executeUpdateSafely("ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_image_url VARCHAR(2000)");
            
            // Make password nullable for OAuth users
            executeUpdateSafely("ALTER TABLE users ALTER COLUMN password DROP NOT NULL");
            
            System.out.println("OAuth2 schema migration completed successfully.");
            
        } catch (Exception e) {
            System.err.println("Error during OAuth2 schema migration: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    private void executeUpdateSafely(String sql) {
        try {
            int rowsAffected = jdbcTemplate.update(sql);
            System.out.println("Executed: " + sql + " (rows affected: " + rowsAffected + ")");
        } catch (DataAccessException e) {
            System.out.println("Skipped (already exists or error): " + sql + " - " + e.getMessage());
        }
    }
} 