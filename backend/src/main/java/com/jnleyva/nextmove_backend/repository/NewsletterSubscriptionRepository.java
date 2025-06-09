package com.jnleyva.nextmove_backend.repository;

import com.jnleyva.nextmove_backend.model.NewsletterSubscription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository interface for NewsletterSubscription entity.
 */
@Repository
public interface NewsletterSubscriptionRepository extends JpaRepository<NewsletterSubscription, Long> {

    /**
     * Find subscription by email address.
     */
    Optional<NewsletterSubscription> findByEmail(String email);

    /**
     * Find subscription by unsubscribe token.
     */
    Optional<NewsletterSubscription> findByUnsubscribeToken(String token);

    /**
     * Check if email exists in subscriptions.
     */
    boolean existsByEmail(String email);

    /**
     * Find all active subscriptions.
     */
    @Query("SELECT n FROM NewsletterSubscription n WHERE n.subscribed = true")
    List<NewsletterSubscription> findAllActiveSubscriptions();

    /**
     * Find subscriptions by source.
     */
    List<NewsletterSubscription> findBySource(String source);

    /**
     * Count active subscriptions.
     */
    @Query("SELECT COUNT(n) FROM NewsletterSubscription n WHERE n.subscribed = true")
    long countActiveSubscriptions();
} 