package com.jnleyva.nextmove_backend.service;

import com.jnleyva.nextmove_backend.model.Interview;
import com.jnleyva.nextmove_backend.repository.InterviewRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Service for sending interview reminder emails.
 * Sends calming, motivational reminders with custom tips based on interview type.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class InterviewReminderService {

    private final InterviewRepository interviewRepository;
    private final EmailService emailService;

    /**
     * Scheduled task that runs every morning at 7:00 AM to send interview reminders
     * for interviews happening today.
     */
    @Scheduled(cron = "0 0 7 * * *", zone = "America/Los_Angeles")
    public void sendDailyInterviewReminders() {
        log.info("Starting daily interview reminder job...");
        
        try {
            LocalDate today = LocalDate.now();
            LocalDateTime startOfDay = today.atStartOfDay();
            LocalDateTime endOfDay = today.atTime(LocalTime.MAX);
            
            List<Interview> todayInterviews = interviewRepository.findInterviewsForDateRange(startOfDay, endOfDay);
            
            log.info("Found {} interviews scheduled for today ({})", todayInterviews.size(), today);
            
            for (Interview interview : todayInterviews) {
                try {
                    sendInterviewReminder(interview);
                    log.info("Sent reminder email for interview ID: {} (Type: {}, Time: {})", 
                            interview.getId(), interview.getType(), interview.getInterviewDate());
                } catch (Exception e) {
                    log.error("Failed to send reminder for interview ID: {}", interview.getId(), e);
                }
            }
            
            log.info("Completed daily interview reminder job. Sent {} reminders.", todayInterviews.size());
        } catch (Exception e) {
            log.error("Error during daily interview reminder job", e);
        }
    }

    /**
     * Send a calming reminder email for a specific interview.
     */
    public void sendInterviewReminder(Interview interview) {
        try {
            Map<String, Object> variables = createEmailVariables(interview);
            
            String userEmail = interview.getApplication().getUser().getEmail();
            String subject = String.format("🌟 Your %s is Today - You've Got This!", interview.getType());
            
            emailService.sendTemplateEmail(
                userEmail,
                subject,
                "emails/interview-reminder",
                variables
            );
            
            log.info("Interview reminder sent to: {} for interview: {}", userEmail, interview.getType());
        } catch (Exception e) {
            log.error("Failed to send interview reminder for interview ID: {}", interview.getId(), e);
            throw new RuntimeException("Failed to send interview reminder", e);
        }
    }

    /**
     * Create email template variables with custom tips based on interview type.
     */
    private Map<String, Object> createEmailVariables(Interview interview) {
        Map<String, Object> variables = new HashMap<>();
        
        // Basic interview information
        variables.put("userName", interview.getApplication().getUser().getUsername());
        variables.put("companyName", interview.getApplication().getCompany());
        variables.put("jobTitle", interview.getApplication().getJobTitle());
        variables.put("interviewType", interview.getType());
        variables.put("interviewTime", interview.getInterviewDate());
        variables.put("location", interview.getLocation());
        variables.put("meetingLink", interview.getMeetingLink());
        variables.put("interviewerName", interview.getInterviewerName());
        variables.put("duration", interview.getDurationMinutes());
        variables.put("notes", interview.getNotes());
        
        // Custom tips based on interview type
        variables.put("customTips", getCustomTips(interview.getType()));
        variables.put("meditationTip", getMeditationTip());
        variables.put("affirmation", getAffirmation());
        
        // Current year for footer
        variables.put("year", LocalDateTime.now().getYear());
        
        return variables;
    }

    /**
     * Get custom preparation tips based on interview type.
     */
    private List<String> getCustomTips(String interviewType) {
        return switch (interviewType.toUpperCase()) {
            case "TECHNICAL_INTERVIEW", "TECHNICAL INTERVIEW" -> List.of(
                "Review key concepts in your programming languages and frameworks",
                "Practice coding problems on a whiteboard or shared screen",
                "Prepare to explain your thought process out loud while solving problems",
                "Have examples ready of challenging technical problems you've solved",
                "Review system design basics if it's a senior role"
            );
            
            case "BEHAVIORAL_INTERVIEW", "BEHAVIORAL INTERVIEW" -> List.of(
                "Prepare STAR method examples (Situation, Task, Action, Result)",
                "Think of specific examples that showcase leadership and problem-solving",
                "Review the company's values and prepare examples that align with them",
                "Practice telling your stories concisely and confidently",
                "Prepare thoughtful questions about team culture and growth opportunities"
            );
            
            case "SYSTEM_DESIGN", "SYSTEM DESIGN" -> List.of(
                "Review scalability patterns: load balancing, caching, database sharding",
                "Practice drawing system architecture diagrams",
                "Think about trade-offs between different design choices",
                "Prepare to discuss CAP theorem and consistency models",
                "Review microservices vs monolith architectural decisions"
            );
            
            case "HR_INTERVIEW", "HR INTERVIEW" -> List.of(
                "Research the company's mission, values, and recent news",
                "Prepare your 'tell me about yourself' elevator pitch",
                "Think about your salary expectations and benefits priorities",
                "Prepare questions about company culture and work-life balance",
                "Review your resume and be ready to explain any gaps or transitions"
            );
            
            case "PHONE_SCREENING", "PHONE SCREENING" -> List.of(
                "Find a quiet space with good phone reception",
                "Have your resume and the job description in front of you",
                "Prepare a brief summary of your background and interest in the role",
                "Research the company and role basics",
                "Keep water nearby and speak clearly and at a steady pace"
            );
            
            case "PANEL_INTERVIEW", "PANEL INTERVIEW" -> List.of(
                "Make eye contact with each panel member when speaking",
                "Ask for names and roles at the beginning if not introduced",
                "Prepare examples that showcase collaboration with diverse teams",
                "Address different perspectives that each panel member might have",
                "Stay calm and take your time - it's okay to pause and think"
            );
            
            case "FINAL_INTERVIEW", "FINAL INTERVIEW" -> List.of(
                "Review all previous interview feedback and prepare follow-up points",
                "Prepare thoughtful questions about long-term vision and strategy",
                "Think about how you'll contribute to the team's success",
                "Be ready to discuss your decision timeline and next steps",
                "Practice expressing genuine enthusiasm for the opportunity"
            );
            
            case "CODING_CHALLENGE", "CODING CHALLENGE" -> List.of(
                "Review common algorithms: sorting, searching, dynamic programming",
                "Practice coding in your preferred language without an IDE",
                "Think out loud and explain your approach before coding",
                "Test your solution with edge cases",
                "Don't forget to analyze time and space complexity"
            );
            
            case "ON_SITE", "ON-SITE", "ON-SITE INTERVIEW" -> List.of(
                "Plan your route and arrive 10-15 minutes early",
                "Bring multiple copies of your resume and a notebook",
                "Dress professionally according to the company culture",
                "Prepare for a full day - bring snacks and stay hydrated",
                "Be friendly to everyone you meet - receptionists, potential teammates"
            );
            
            case "VIDEO_CALL", "VIDEO CALL" -> List.of(
                "Test your camera, microphone, and internet connection",
                "Choose a quiet space with good lighting and a professional background",
                "Have a backup plan (phone number) in case of technical issues",
                "Look at the camera, not the screen, when speaking",
                "Keep water nearby and maintain good posture"
            );
            
            case "MANAGER_INTERVIEW", "MANAGER INTERVIEW" -> List.of(
                "Prepare examples of how you've worked with previous managers",
                "Think about your preferred management style and communication frequency",
                "Prepare questions about team goals and success metrics",
                "Discuss your career aspirations and how this role fits in",
                "Show interest in understanding their leadership philosophy"
            );
            
            case "CULTURAL_FIT", "CULTURAL FIT" -> List.of(
                "Research the company's values, mission, and culture",
                "Prepare examples of how you've thrived in collaborative environments",
                "Think about what motivates you and how it aligns with their culture",
                "Ask about team traditions, social activities, and work environment",
                "Be authentic - cultural fit should be mutual"
            );
            
            default -> List.of(
                "Research the company and role thoroughly",
                "Prepare thoughtful questions about the position and team",
                "Review your resume and be ready to discuss your experience",
                "Practice your elevator pitch and key accomplishments",
                "Arrive early and bring a positive, enthusiastic attitude"
            );
        };
    }

    /**
     * Get a meditation/mindfulness tip for the morning of the interview.
     */
    private String getMeditationTip() {
        List<String> tips = List.of(
            "Take 5 deep breaths: inhale for 4 counts, hold for 4, exhale for 6. This activates your parasympathetic nervous system and reduces anxiety.",
            "Try a 2-minute body scan: start from your toes and work up to your head, noticing and releasing any tension you find.",
            "Practice loving-kindness meditation: send good wishes to yourself, then to your interviewer, creating positive energy for your meeting.",
            "Use the 5-4-3-2-1 grounding technique: notice 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, 1 you can taste.",
            "Visualize the interview going well: see yourself speaking confidently, connecting with the interviewer, and walking out feeling proud.",
            "Practice mindful walking: if you're walking to the interview, focus on each step and your breathing to center yourself.",
            "Do gentle neck and shoulder rolls to release physical tension that often builds up before important meetings."
        );
        
        return tips.get((int) (Math.random() * tips.size()));
    }

    /**
     * Get a positive affirmation for confidence building.
     */
    private String getAffirmation() {
        List<String> affirmations = List.of(
            "I am well-prepared and confident in my abilities.",
            "I bring unique value and perspective to this opportunity.",
            "I am worthy of this role and will contribute meaningfully to the team.",
            "My experiences have prepared me perfectly for this moment.",
            "I trust myself to handle any question with grace and authenticity.",
            "I am calm, focused, and ready to showcase my talents.",
            "This interview is a conversation between future colleagues.",
            "I have something valuable to offer, and they are lucky to meet me.",
            "I am exactly where I need to be in my career journey.",
            "My preparation and passion will shine through naturally."
        );
        
        return affirmations.get((int) (Math.random() * affirmations.size()));
    }
} 