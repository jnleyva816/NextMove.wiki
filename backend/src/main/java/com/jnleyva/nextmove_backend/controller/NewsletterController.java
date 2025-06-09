package com.jnleyva.nextmove_backend.controller;

import com.jnleyva.nextmove_backend.model.dto.NewsletterSubscriptionDto;
import com.jnleyva.nextmove_backend.service.NewsletterService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * REST controller for newsletter subscription management.
 */
@RestController
@RequestMapping("/api/newsletter")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = {"http://localhost:3000", "https://nextmove.com"})
public class NewsletterController {

    private final NewsletterService newsletterService;

    /**
     * Subscribe to newsletter.
     */
    @PostMapping("/subscribe")
    public ResponseEntity<Map<String, Object>> subscribe(@Valid @RequestBody NewsletterSubscriptionDto dto) {
        try {
            var subscription = newsletterService.subscribe(dto);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Successfully subscribed to newsletter");
            response.put("email", subscription.getEmail());
            
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
            log.error("Error subscribing to newsletter: {}", e.getMessage(), e);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "An error occurred while subscribing to newsletter");
            
            return ResponseEntity.internalServerError().body(response);
        }
    }

    /**
     * Unsubscribe from newsletter using token.
     */
    @GetMapping("/unsubscribe")
    public ResponseEntity<String> unsubscribe(@RequestParam String token) {
        try {
            boolean success = newsletterService.unsubscribe(token);
            
            if (success) {
                return ResponseEntity.ok(generateUnsubscribeSuccessPage());
            } else {
                return ResponseEntity.badRequest().body(generateUnsubscribeErrorPage("Invalid or expired unsubscribe link"));
            }
        } catch (Exception e) {
            log.error("Error unsubscribing from newsletter: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(generateUnsubscribeErrorPage("An error occurred while unsubscribing"));
        }
    }

    /**
     * Get newsletter subscription statistics (admin only).
     */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        try {
            Map<String, Object> stats = newsletterService.getSubscriptionStats();
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            log.error("Error getting newsletter stats: {}", e.getMessage(), e);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "An error occurred while retrieving statistics");
            
            return ResponseEntity.internalServerError().body(response);
        }
    }

    /**
     * Send newsletter (admin only).
     */
    @PostMapping("/send")
    public ResponseEntity<Map<String, Object>> sendNewsletter(
            @RequestParam String subject,
            @RequestParam String templateName,
            @RequestBody(required = false) Map<String, Object> variables) {
        try {
            if (variables == null) {
                variables = new HashMap<>();
            }
            
            // This should be protected with admin authentication in a real app
            newsletterService.sendNewsletter(subject, templateName, variables);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Newsletter sent successfully");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error sending newsletter: {}", e.getMessage(), e);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "An error occurred while sending newsletter");
            
            return ResponseEntity.internalServerError().body(response);
        }
    }

    /**
     * Generate HTML page for successful unsubscribe.
     */
    private String generateUnsubscribeSuccessPage() {
        return """
            <!DOCTYPE html>
            <html>
            <head>
                <title>Unsubscribed - NextMove</title>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <style>
                    body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; text-align: center; }
                    .container { background: #f9f9f9; padding: 40px; border-radius: 8px; border: 1px solid #ddd; }
                    .success { color: #28a745; }
                    .btn { display: inline-block; padding: 12px 24px; background: #007bff; color: white; text-decoration: none; border-radius: 4px; margin-top: 20px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <h1 class="success">✓ Successfully Unsubscribed</h1>
                    <p>You have been successfully unsubscribed from the NextMove newsletter.</p>
                    <p>We're sorry to see you go! If you change your mind, you can always subscribe again from our website.</p>
                    <a href="http://localhost:3000" class="btn">Visit NextMove</a>
                </div>
            </body>
            </html>
            """;
    }

    /**
     * Generate HTML page for unsubscribe error.
     */
    private String generateUnsubscribeErrorPage(String message) {
        return String.format("""
            <!DOCTYPE html>
            <html>
            <head>
                <title>Unsubscribe Error - NextMove</title>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <style>
                    body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; text-align: center; }
                    .container { background: #f9f9f9; padding: 40px; border-radius: 8px; border: 1px solid #ddd; }
                    .error { color: #dc3545; }
                    .btn { display: inline-block; padding: 12px 24px; background: #007bff; color: white; text-decoration: none; border-radius: 4px; margin-top: 20px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <h1 class="error">⚠ Unsubscribe Error</h1>
                    <p>%s</p>
                    <p>If you continue to have issues, please contact our support team.</p>
                    <a href="http://localhost:3000" class="btn">Visit NextMove</a>
                </div>
            </body>
            </html>
            """, message);
    }
} 