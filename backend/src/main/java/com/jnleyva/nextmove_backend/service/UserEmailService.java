package com.jnleyva.nextmove_backend.service;

import com.jnleyva.nextmove_backend.config.EmailConfig;
import com.jnleyva.nextmove_backend.model.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/**
 * Service for sending user-related emails (welcome, verification, password reset).
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class UserEmailService {

    private final EmailService emailService;
    private final EmailConfig emailConfig;

    /**
     * Send welcome email to new user.
     */
    public void sendWelcomeEmail(User user) {
        try {
            Map<String, Object> variables = new HashMap<>();
            variables.put("username", user.getUsername());
            variables.put("email", user.getEmail());
            variables.put("loginUrl", emailConfig.getBaseUrl() + "/login");
            variables.put("dashboardUrl", emailConfig.getBaseUrl() + "/dashboard");
            variables.put("supportEmail", emailConfig.getSupportEmail());
            variables.put("year", LocalDateTime.now().getYear());

            emailService.sendTemplateEmail(
                user.getEmail(),
                "Welcome to NextMove - Your Job Tracking Journey Starts Here!",
                "emails/welcome",
                variables
            );
            
            log.info("Welcome email sent to user: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send welcome email to user: {}", user.getEmail(), e);
        }
    }

    /**
     * Send email verification email.
     */
    public String sendEmailVerification(User user) {
        String token = UUID.randomUUID().toString();
        user.setEmailVerificationToken(token);
        user.setEmailVerificationExpiresAt(LocalDateTime.now().plusHours(24));

        try {
            Map<String, Object> variables = new HashMap<>();
            variables.put("username", user.getUsername());
            variables.put("verificationUrl", emailConfig.getBaseUrl() + "/verify-email?token=" + token);
            variables.put("supportEmail", emailConfig.getSupportEmail());
            variables.put("year", LocalDateTime.now().getYear());

            emailService.sendTemplateEmail(
                user.getEmail(),
                "Verify Your NextMove Account",
                "emails/email-verification",
                variables
            );
            
            log.info("Email verification sent to user: {}", user.getEmail());
            return token;
        } catch (Exception e) {
            log.error("Failed to send email verification to user: {}", user.getEmail(), e);
            throw new RuntimeException("Failed to send verification email", e);
        }
    }

    /**
     * Send password reset email.
     */
    public String sendPasswordResetEmail(User user) {
        String token = UUID.randomUUID().toString();
        user.setPasswordResetToken(token);
        user.setPasswordResetExpiresAt(LocalDateTime.now().plusHours(1));

        try {
            Map<String, Object> variables = new HashMap<>();
            variables.put("username", user.getUsername());
            variables.put("resetUrl", emailConfig.getBaseUrl() + "/reset-password?token=" + token);
            variables.put("supportEmail", emailConfig.getSupportEmail());
            variables.put("year", LocalDateTime.now().getYear());

            emailService.sendTemplateEmail(
                user.getEmail(),
                "Reset Your NextMove Password",
                "emails/password-reset",
                variables
            );
            
            log.info("Password reset email sent to user: {}", user.getEmail());
            return token;
        } catch (Exception e) {
            log.error("Failed to send password reset email to user: {}", user.getEmail(), e);
            throw new RuntimeException("Failed to send password reset email", e);
        }
    }

    /**
     * Send account locked notification email.
     */
    public void sendAccountLockedEmail(User user) {
        try {
            Map<String, Object> variables = new HashMap<>();
            variables.put("username", user.getUsername());
            variables.put("unlockTime", user.getAccountLockedUntil());
            variables.put("supportEmail", emailConfig.getSupportEmail());
            variables.put("year", LocalDateTime.now().getYear());

            emailService.sendTemplateEmail(
                user.getEmail(),
                "NextMove Account Temporarily Locked",
                "emails/account-locked",
                variables
            );
            
            log.info("Account locked email sent to user: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send account locked email to user: {}", user.getEmail(), e);
        }
    }

    /**
     * Send email verification success confirmation.
     */
    public void sendEmailVerificationSuccess(User user) {
        try {
            Map<String, Object> variables = new HashMap<>();
            variables.put("username", user.getUsername());
            variables.put("loginUrl", emailConfig.getBaseUrl() + "/login");
            variables.put("dashboardUrl", emailConfig.getBaseUrl() + "/dashboard");
            variables.put("supportEmail", emailConfig.getSupportEmail());
            variables.put("year", LocalDateTime.now().getYear());

            emailService.sendTemplateEmail(
                user.getEmail(),
                "Email Verified Successfully - Welcome to NextMove!",
                "emails/email-verified",
                variables
            );
            
            log.info("Email verification success sent to user: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send email verification success to user: {}", user.getEmail(), e);
        }
    }

    /**
     * Send account linked notification email when local account is linked to OAuth provider.
     */
    public void sendAccountLinkedNotification(User user, String provider) {
        try {
            Map<String, Object> variables = new HashMap<>();
            variables.put("username", user.getUsername());
            variables.put("provider", provider.toLowerCase());
            variables.put("providerCapitalized", provider.substring(0, 1).toUpperCase() + provider.substring(1).toLowerCase());
            variables.put("loginUrl", emailConfig.getBaseUrl() + "/login");
            variables.put("dashboardUrl", emailConfig.getBaseUrl() + "/dashboard");
            variables.put("supportEmail", emailConfig.getSupportEmail());
            variables.put("year", LocalDateTime.now().getYear());

            emailService.sendTemplateEmail(
                user.getEmail(),
                "Account Successfully Linked to " + provider.substring(0, 1).toUpperCase() + provider.substring(1).toLowerCase(),
                "emails/account-linked",
                variables
            );
            
            log.info("Account linked notification sent to user: {} for provider: {}", user.getEmail(), provider);
        } catch (Exception e) {
            log.error("Failed to send account linked notification to user: {} for provider: {}", user.getEmail(), provider, e);
        }
    }
} 