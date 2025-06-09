package com.jnleyva.nextmove_backend.controller;

import com.jnleyva.nextmove_backend.model.Interview;
import com.jnleyva.nextmove_backend.repository.InterviewRepository;
import com.jnleyva.nextmove_backend.service.InterviewReminderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Controller for managing interview reminders.
 * Provides endpoints for testing and monitoring the reminder system.
 */
@RestController
@RequestMapping("/api/interview-reminders")
@RequiredArgsConstructor
@Slf4j
public class InterviewReminderController {

    private final InterviewReminderService reminderService;
    private final InterviewRepository interviewRepository;

    /**
     * Manually trigger today's interview reminders (for testing)
     */
    @PostMapping("/send-today")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> sendTodayReminders() {
        log.info("Manual trigger for today's interview reminders");
        
        try {
            reminderService.sendDailyInterviewReminders();
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Interview reminders sent successfully for today");
            response.put("timestamp", LocalDateTime.now());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error manually sending interview reminders", e);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to send interview reminders: " + e.getMessage());
            response.put("timestamp", LocalDateTime.now());
            
            return ResponseEntity.internalServerError().body(response);
        }
    }

    /**
     * Send reminder for a specific interview (for testing)
     */
    @PostMapping("/send/{interviewId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> sendSpecificReminder(@PathVariable Long interviewId) {
        log.info("Manual trigger for interview reminder: {}", interviewId);
        
        try {
            Interview interview = interviewRepository.findById(interviewId)
                .orElseThrow(() -> new RuntimeException("Interview not found with id: " + interviewId));
            
            reminderService.sendInterviewReminder(interview);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Interview reminder sent successfully");
            response.put("interviewId", interviewId);
            response.put("interviewType", interview.getType());
            response.put("userEmail", interview.getApplication().getUser().getEmail());
            response.put("timestamp", LocalDateTime.now());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error sending specific interview reminder for ID: {}", interviewId, e);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to send interview reminder: " + e.getMessage());
            response.put("interviewId", interviewId);
            response.put("timestamp", LocalDateTime.now());
            
            return ResponseEntity.internalServerError().body(response);
        }
    }

    /**
     * Get today's interviews that would receive reminders
     */
    @GetMapping("/today")
    public ResponseEntity<Map<String, Object>> getTodayInterviews() {
        try {
            LocalDate today = LocalDate.now();
            LocalDateTime startOfDay = today.atStartOfDay();
            LocalDateTime endOfDay = today.atTime(LocalTime.MAX);
            
            List<Interview> todayInterviews = interviewRepository.findInterviewsForDateRange(startOfDay, endOfDay);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("date", today);
            response.put("count", todayInterviews.size());
            response.put("interviews", todayInterviews.stream().map(interview -> {
                Map<String, Object> interviewInfo = new HashMap<>();
                interviewInfo.put("id", interview.getId());
                interviewInfo.put("type", interview.getType());
                interviewInfo.put("time", interview.getInterviewDate());
                interviewInfo.put("company", interview.getApplication().getCompany());
                interviewInfo.put("jobTitle", interview.getApplication().getJobTitle());
                interviewInfo.put("userEmail", interview.getApplication().getUser().getEmail());
                interviewInfo.put("status", interview.getStatus());
                return interviewInfo;
            }).toList());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error getting today's interviews", e);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to get today's interviews: " + e.getMessage());
            
            return ResponseEntity.internalServerError().body(response);
        }
    }

    /**
     * Get upcoming interviews for the next 7 days
     */
    @GetMapping("/upcoming")
    public ResponseEntity<Map<String, Object>> getUpcomingInterviews() {
        try {
            LocalDateTime now = LocalDateTime.now();
            LocalDateTime nextWeek = now.plusDays(7);
            
            List<Interview> upcomingInterviews = interviewRepository.findInterviewsForDateRange(now, nextWeek);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("startDate", now.toLocalDate());
            response.put("endDate", nextWeek.toLocalDate());
            response.put("count", upcomingInterviews.size());
            response.put("interviews", upcomingInterviews.stream().map(interview -> {
                Map<String, Object> interviewInfo = new HashMap<>();
                interviewInfo.put("id", interview.getId());
                interviewInfo.put("type", interview.getType());
                interviewInfo.put("time", interview.getInterviewDate());
                interviewInfo.put("company", interview.getApplication().getCompany());
                interviewInfo.put("jobTitle", interview.getApplication().getJobTitle());
                interviewInfo.put("userEmail", interview.getApplication().getUser().getEmail());
                interviewInfo.put("status", interview.getStatus());
                interviewInfo.put("daysUntil", java.time.Duration.between(now, interview.getInterviewDate()).toDays());
                return interviewInfo;
            }).toList());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error getting upcoming interviews", e);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to get upcoming interviews: " + e.getMessage());
            
            return ResponseEntity.internalServerError().body(response);
        }
    }

    /**
     * Get reminder system status and configuration
     */
    @GetMapping("/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getReminderStatus() {
        Map<String, Object> status = new HashMap<>();
        status.put("success", true);
        status.put("enabled", true);
        status.put("schedule", "Daily at 7:00 AM (America/Los_Angeles timezone)");
        status.put("cronExpression", "0 0 7 * * *");
        status.put("timezone", "America/Los_Angeles");
        status.put("currentTime", LocalDateTime.now());
        status.put("description", "Sends calming reminder emails with custom tips based on interview type");
        
        // Get statistics
        try {
            LocalDate today = LocalDate.now();
            LocalDateTime startOfDay = today.atStartOfDay();
            LocalDateTime endOfDay = today.atTime(LocalTime.MAX);
            
            List<Interview> todayInterviews = interviewRepository.findInterviewsForDateRange(startOfDay, endOfDay);
            status.put("todayInterviewCount", todayInterviews.size());
            
            LocalDateTime nextWeek = LocalDateTime.now().plusDays(7);
            List<Interview> upcomingInterviews = interviewRepository.findInterviewsForDateRange(LocalDateTime.now(), nextWeek);
            status.put("upcomingInterviewCount", upcomingInterviews.size());
            
        } catch (Exception e) {
            log.error("Error getting interview statistics for status", e);
            status.put("todayInterviewCount", "Error");
            status.put("upcomingInterviewCount", "Error");
        }
        
        return ResponseEntity.ok(status);
    }
} 