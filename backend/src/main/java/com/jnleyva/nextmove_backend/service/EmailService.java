package com.jnleyva.nextmove_backend.service;

import com.jnleyva.nextmove_backend.config.EmailConfig;
import com.jnleyva.nextmove_backend.model.dto.EmailDto;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.util.Map;

/**
 * Service for sending emails using SMTP.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;
    private final EmailConfig emailConfig;

    /**
     * Send simple text email.
     */
    public void sendTextEmail(String to, String subject, String content) {
        if (!emailConfig.isEmailEnabled()) {
            log.info("Email sending is disabled. Would send email to: {}, subject: {}", to, subject);
            return;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(emailConfig.getFromEmail());
            message.setTo(to);
            message.setSubject(subject);
            message.setText(content);

            mailSender.send(message);
            log.info("Text email sent successfully to: {}", to);
        } catch (Exception e) {
            log.error("Failed to send text email to: {}", to, e);
            throw new RuntimeException("Failed to send email", e);
        }
    }

    /**
     * Send HTML email using template.
     */
    public void sendHtmlEmail(EmailDto emailDto) {
        if (!emailConfig.isEmailEnabled()) {
            log.info("Email sending is disabled. Would send email to: {}, subject: {}", 
                    emailDto.getTo(), emailDto.getSubject());
            return;
        }

        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");

            helper.setFrom(emailConfig.getFromEmail());
            helper.setTo(emailDto.getTo());
            helper.setSubject(emailDto.getSubject());

            String htmlContent;
            if (emailDto.getTemplateName() != null && emailDto.getTemplateVariables() != null) {
                htmlContent = processTemplate(emailDto.getTemplateName(), emailDto.getTemplateVariables());
            } else {
                htmlContent = emailDto.getContent();
            }

            helper.setText(htmlContent, true);

            // Add CC recipients if provided
            if (emailDto.getCc() != null && !emailDto.getCc().isEmpty()) {
                helper.setCc(emailDto.getCc().toArray(new String[0]));
            }

            // Add BCC recipients if provided
            if (emailDto.getBcc() != null && !emailDto.getBcc().isEmpty()) {
                helper.setBcc(emailDto.getBcc().toArray(new String[0]));
            }

            mailSender.send(mimeMessage);
            log.info("HTML email sent successfully to: {}", emailDto.getTo());
        } catch (MessagingException e) {
            log.error("Failed to send HTML email to: {}", emailDto.getTo(), e);
            throw new RuntimeException("Failed to send email", e);
        }
    }

    /**
     * Process Thymeleaf template with variables.
     */
    private String processTemplate(String templateName, Map<String, Object> variables) {
        Context context = new Context();
        context.setVariables(variables);
        return templateEngine.process(templateName, context);
    }

    /**
     * Send email with template processing.
     */
    public void sendTemplateEmail(String to, String subject, String templateName, Map<String, Object> variables) {
        EmailDto emailDto = EmailDto.builder()
                .to(to)
                .subject(subject)
                .templateName(templateName)
                .templateVariables(variables)
                .isHtml(true)
                .build();

        sendHtmlEmail(emailDto);
    }
} 