package com.jnleyva.nextmove_backend.model.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

/**
 * Base DTO for email data.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmailDto {
    private String to;
    private List<String> cc;
    private List<String> bcc;
    private String subject;
    private String content;
    private boolean isHtml;
    private Map<String, Object> templateVariables;
    private String templateName;
    private List<String> attachments;
} 