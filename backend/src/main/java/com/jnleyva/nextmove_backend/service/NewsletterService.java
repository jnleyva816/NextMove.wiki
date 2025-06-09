package com.jnleyva.nextmove_backend.service;

import com.jnleyva.nextmove_backend.config.EmailConfig;
import com.jnleyva.nextmove_backend.model.NewsletterSubscription;
import com.jnleyva.nextmove_backend.model.User;
import com.jnleyva.nextmove_backend.model.dto.NewsletterSubscriptionDto;
import com.jnleyva.nextmove_backend.repository.NewsletterSubscriptionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Service for managing newsletter subscriptions and sending newsletters.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class NewsletterService {

    private final NewsletterSubscriptionRepository subscriptionRepository;
    private final EmailService emailService;
    private final EmailConfig emailConfig;

    /**
     * Subscribe email to newsletter.
     */
    @Transactional
    public NewsletterSubscription subscribe(NewsletterSubscriptionDto dto) {
        // Check if already subscribed
        var existing = subscriptionRepository.findByEmail(dto.getEmail());
        if (existing.isPresent()) {
            NewsletterSubscription subscription = existing.get();
            if (subscription.isSubscribed()) {
                throw new RuntimeException("Email is already subscribed to the newsletter");
            } else {
                // Reactivate subscription
                subscription.setSubscribed(true);
                subscription.setUnsubscribedAt(null);
                subscription.setFirstName(dto.getFirstName());
                subscription.setLastName(dto.getLastName());
                subscription.setUpdatedAt(LocalDateTime.now());
                
                NewsletterSubscription saved = subscriptionRepository.save(subscription);
                sendSubscriptionConfirmationEmail(saved);
                return saved;
            }
        }

        // Create new subscription
        NewsletterSubscription subscription = new NewsletterSubscription(
            dto.getEmail(),
            dto.getFirstName(),
            dto.getLastName(),
            "LANDING_PAGE"
        );
        subscription.setUnsubscribeToken(UUID.randomUUID().toString());

        NewsletterSubscription saved = subscriptionRepository.save(subscription);
        sendSubscriptionConfirmationEmail(saved);
        
        log.info("New newsletter subscription created for: {}", dto.getEmail());
        return saved;
    }

    /**
     * Subscribe user to newsletter during registration.
     */
    @Transactional
    public NewsletterSubscription subscribeUser(User user) {
        // Check if already subscribed
        var existing = subscriptionRepository.findByEmail(user.getEmail());
        if (existing.isPresent()) {
            NewsletterSubscription subscription = existing.get();
            if (!subscription.isSubscribed()) {
                subscription.setSubscribed(true);
                subscription.setUnsubscribedAt(null);
                subscription.setUpdatedAt(LocalDateTime.now());
                return subscriptionRepository.save(subscription);
            }
            return subscription;
        }

        // Extract name from user profile if available
        String firstName = null;
        String lastName = null;
        if (user.getProfile() != null) {
            firstName = user.getProfile().getFirstName();
            lastName = user.getProfile().getLastName();
        }

        NewsletterSubscription subscription = new NewsletterSubscription(
            user.getEmail(),
            firstName,
            lastName,
            "USER_REGISTRATION"
        );
        subscription.setUnsubscribeToken(UUID.randomUUID().toString());

        NewsletterSubscription saved = subscriptionRepository.save(subscription);
        log.info("User subscribed to newsletter during registration: {}", user.getEmail());
        return saved;
    }

    /**
     * Unsubscribe from newsletter using token.
     */
    @Transactional
    public boolean unsubscribe(String token) {
        var subscription = subscriptionRepository.findByUnsubscribeToken(token);
        if (subscription.isPresent()) {
            NewsletterSubscription sub = subscription.get();
            sub.setSubscribed(false);
            sub.setUnsubscribedAt(LocalDateTime.now());
            sub.setUpdatedAt(LocalDateTime.now());
            subscriptionRepository.save(sub);
            
            sendUnsubscribeConfirmationEmail(sub);
            log.info("User unsubscribed from newsletter: {}", sub.getEmail());
            return true;
        }
        return false;
    }

    /**
     * Send newsletter to all active subscribers.
     */
    public void sendNewsletter(String subject, String templateName, Map<String, Object> variables) {
        List<NewsletterSubscription> activeSubscriptions = subscriptionRepository.findAllActiveSubscriptions();
        
        log.info("Sending newsletter to {} active subscribers", activeSubscriptions.size());
        
        for (NewsletterSubscription subscription : activeSubscriptions) {
            try {
                Map<String, Object> emailVariables = new HashMap<>(variables);
                emailVariables.put("displayName", subscription.getDisplayName());
                emailVariables.put("firstName", subscription.getFirstName());
                emailVariables.put("unsubscribeUrl", 
                    emailConfig.getBackendUrl() + "/api/newsletter/unsubscribe?token=" + subscription.getUnsubscribeToken());
                emailVariables.put("year", LocalDateTime.now().getYear());

                emailService.sendTemplateEmail(
                    subscription.getEmail(),
                    subject,
                    templateName,
                    emailVariables
                );
                
                Thread.sleep(100); // Small delay to avoid overwhelming SMTP server
            } catch (Exception e) {
                log.error("Failed to send newsletter to: {}", subscription.getEmail(), e);
            }
        }
        
        log.info("Newsletter sending completed");
    }

    /**
     * Get subscription statistics.
     */
    public Map<String, Object> getSubscriptionStats() {
        long totalActive = subscriptionRepository.countActiveSubscriptions();
        long totalAll = subscriptionRepository.count();
        
        Map<String, Object> stats = new HashMap<>();
        stats.put("activeSubscriptions", totalActive);
        stats.put("totalSubscriptions", totalAll);
        stats.put("unsubscribed", totalAll - totalActive);
        
        return stats;
    }

    /**
     * Send subscription confirmation email.
     */
    private void sendSubscriptionConfirmationEmail(NewsletterSubscription subscription) {
        try {
            Map<String, Object> variables = new HashMap<>();
            variables.put("displayName", subscription.getDisplayName());
            variables.put("firstName", subscription.getFirstName());
            variables.put("unsubscribeUrl", 
                emailConfig.getBackendUrl() + "/api/newsletter/unsubscribe?token=" + subscription.getUnsubscribeToken());
            variables.put("supportEmail", emailConfig.getSupportEmail());
            variables.put("year", LocalDateTime.now().getYear());

            emailService.sendTemplateEmail(
                subscription.getEmail(),
                "Welcome to NextMove Newsletter!",
                "emails/newsletter-welcome",
                variables
            );
            
            log.info("Newsletter subscription confirmation sent to: {}", subscription.getEmail());
        } catch (Exception e) {
            log.error("Failed to send newsletter subscription confirmation to: {}", subscription.getEmail(), e);
        }
    }

    /**
     * Send unsubscribe confirmation email.
     */
    private void sendUnsubscribeConfirmationEmail(NewsletterSubscription subscription) {
        try {
            Map<String, Object> variables = new HashMap<>();
            variables.put("displayName", subscription.getDisplayName());
            variables.put("firstName", subscription.getFirstName());
            variables.put("supportEmail", emailConfig.getSupportEmail());
            variables.put("year", LocalDateTime.now().getYear());

            emailService.sendTemplateEmail(
                subscription.getEmail(),
                "You've been unsubscribed from NextMove Newsletter",
                "emails/newsletter-unsubscribe",
                variables
            );
            
            log.info("Newsletter unsubscribe confirmation sent to: {}", subscription.getEmail());
        } catch (Exception e) {
            log.error("Failed to send newsletter unsubscribe confirmation to: {}", subscription.getEmail(), e);
        }
    }
} 