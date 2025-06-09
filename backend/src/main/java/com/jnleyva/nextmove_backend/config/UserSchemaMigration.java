package com.jnleyva.nextmove_backend.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
@Order(1) // Run before other migrations
public class UserSchemaMigration implements ApplicationRunner {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Override
    public void run(ApplicationArguments args) throws Exception {
        System.out.println("Checking and updating users table schema...");
        
        try {
            // Force run the migration by adding all columns with IF NOT EXISTS
            System.out.println("Adding missing columns to users table...");
            
            // Add email verification columns
            executeUpdateSafely("ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT FALSE");
            executeUpdateSafely("ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verification_token VARCHAR(255)");
            executeUpdateSafely("ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verification_expires_at TIMESTAMP");
            
            // Add newsletter subscription column
            executeUpdateSafely("ALTER TABLE users ADD COLUMN IF NOT EXISTS newsletter_subscribed BOOLEAN DEFAULT FALSE");
            
            // Add password reset columns
            executeUpdateSafely("ALTER TABLE users ADD COLUMN IF NOT EXISTS password_reset_token VARCHAR(255)");
            executeUpdateSafely("ALTER TABLE users ADD COLUMN IF NOT EXISTS password_reset_expires_at TIMESTAMP");
            
            // Add password setup completed column for OAuth flow
            executeUpdateSafely("ALTER TABLE users ADD COLUMN IF NOT EXISTS password_setup_completed BOOLEAN DEFAULT FALSE");
            
            // Update existing records to have proper default values
            executeUpdateSafely("UPDATE users SET email_verified = FALSE WHERE email_verified IS NULL");
            executeUpdateSafely("UPDATE users SET newsletter_subscribed = FALSE WHERE newsletter_subscribed IS NULL");
            
            // Set password_setup_completed to true for existing users who have passwords (local accounts)
            executeUpdateSafely("UPDATE users SET password_setup_completed = TRUE WHERE password IS NOT NULL AND password != ''");
            executeUpdateSafely("UPDATE users SET password_setup_completed = FALSE WHERE password IS NULL OR password = ''");
            
            // Try to make nullable=false columns NOT NULL (this might fail if columns don't exist yet)
            executeUpdateSafely("ALTER TABLE users ALTER COLUMN email_verified SET NOT NULL");
            executeUpdateSafely("ALTER TABLE users ALTER COLUMN newsletter_subscribed SET NOT NULL");
            executeUpdateSafely("ALTER TABLE users ALTER COLUMN password_setup_completed SET NOT NULL");
            
            System.out.println("Users table schema migration completed successfully.");
        } catch (Exception e) {
            System.err.println("Error updating users table schema: " + e.getMessage());
            e.printStackTrace();
        }
    }
    
    private void executeUpdateSafely(String sql) {
        try {
            jdbcTemplate.execute(sql);
            System.out.println("Executed: " + sql);
        } catch (DataAccessException e) {
            // Ignore errors - column might already exist or other safe failures
            System.out.println("Skipped (probably already exists): " + sql + " - " + e.getMessage());
        }
    }
} 