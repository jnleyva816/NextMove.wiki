package com.jnleyva.nextmove_backend.repository;

import com.jnleyva.nextmove_backend.model.Interview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface InterviewRepository extends JpaRepository<Interview, Long> {
    List<Interview> findByApplicationId(Long applicationId);
    
    /**
     * Find interviews scheduled for a specific date range (for morning reminders)
     * Excludes cancelled and completed interviews
     */
    @Query("SELECT i FROM Interview i JOIN FETCH i.application a JOIN FETCH a.user u " +
           "WHERE i.interviewDate BETWEEN :startDate AND :endDate " +
           "AND i.status IN ('SCHEDULED', 'RESCHEDULED') " +
           "ORDER BY i.interviewDate ASC")
    List<Interview> findInterviewsForDateRange(@Param("startDate") LocalDateTime startDate, 
                                              @Param("endDate") LocalDateTime endDate);
} 