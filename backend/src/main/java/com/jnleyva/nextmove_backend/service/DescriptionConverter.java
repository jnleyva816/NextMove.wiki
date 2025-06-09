package com.jnleyva.nextmove_backend.service;

import com.vladsch.flexmark.html2md.converter.FlexmarkHtmlConverter;
import com.vladsch.flexmark.util.data.MutableDataSet;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.select.Elements;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

/**
 * Universal service for converting HTML and JavaScript content to well-formatted Markdown.
 * This service is designed to be used by all job parsers to ensure consistent
 * and readable job description formatting.
 */
@Service
public class DescriptionConverter {
    
    private static final Logger logger = LoggerFactory.getLogger(DescriptionConverter.class);
    
    private final FlexmarkHtmlConverter htmlToMarkdownConverter;
    
    // Patterns for cleaning up common issues
    private static final Pattern MULTIPLE_NEWLINES = Pattern.compile("\\n{3,}");
    private static final Pattern TRAILING_SPACES = Pattern.compile(" +$", Pattern.MULTILINE);
    private static final Pattern EMPTY_HEADERS = Pattern.compile("^#+\\s*$", Pattern.MULTILINE);
    private static final Pattern DUPLICATE_HEADERS = Pattern.compile("(^#+\\s+(.+)$)\\n+(^#+\\s+\\2$)", Pattern.MULTILINE);
    
    public DescriptionConverter() {
        // Configure the HTML to Markdown converter with optimal settings
        MutableDataSet options = new MutableDataSet();
        
        // Configure conversion options for better formatting
        options.set(FlexmarkHtmlConverter.SETEXT_HEADINGS, false); // Use ATX headings (##)
        options.set(FlexmarkHtmlConverter.OUTPUT_UNKNOWN_TAGS, false); // Skip unknown HTML tags
        options.set(FlexmarkHtmlConverter.TYPOGRAPHIC_QUOTES, false); // Keep simple quotes
        options.set(FlexmarkHtmlConverter.TYPOGRAPHIC_SMARTS, false); // Keep simple punctuation
        options.set(FlexmarkHtmlConverter.WRAP_AUTO_LINKS, false); // Don't wrap auto-detected links
        options.set(FlexmarkHtmlConverter.EXTRACT_AUTO_LINKS, false); // Don't extract auto links
        options.set(FlexmarkHtmlConverter.RENDER_COMMENTS, false); // Skip HTML comments
        options.set(FlexmarkHtmlConverter.DOT_ONLY_NUMERIC_LISTS, true); // Use . for numeric lists
        options.set(FlexmarkHtmlConverter.PRE_CODE_PRESERVE_EMPHASIS, false); // Clean up code blocks
        
        this.htmlToMarkdownConverter = FlexmarkHtmlConverter.builder(options).build();
    }
    
    /**
     * Convert raw HTML content to clean, formatted Markdown.
     * This is the main method that should be used by all parsers.
     * 
     * @param htmlContent Raw HTML content from job description
     * @return Clean, formatted Markdown text
     */
    public String convertToMarkdown(String htmlContent) {
        if (htmlContent == null || htmlContent.trim().isEmpty()) {
            return null;
        }
        
        try {
            logger.debug("Converting HTML content to Markdown, length: {}", htmlContent.length());
            
            // Step 1: Clean and preprocess the HTML
            String cleanedHtml = preprocessHtml(htmlContent);
            
            // Step 2: Convert to Markdown
            String markdown = htmlToMarkdownConverter.convert(cleanedHtml);
            
            // Step 3: Post-process the Markdown for better readability
            String finalMarkdown = postProcessMarkdown(markdown);
            
            logger.debug("Conversion complete, Markdown length: {}", finalMarkdown.length());
            return finalMarkdown;
            
        } catch (Exception e) {
            logger.error("Error converting HTML to Markdown", e);
            // Fallback to simple text extraction
            return extractPlainTextFallback(htmlContent);
        }
    }
    
    /**
     * Convert JSoup Element to Markdown.
     * Useful when parsers already have a JSoup Element.
     * 
     * @param element JSoup Element containing job description
     * @return Clean, formatted Markdown text
     */
    public String convertElementToMarkdown(Element element) {
        if (element == null) {
            return null;
        }
        
        return convertToMarkdown(element.html());
    }
    
    /**
     * Extract and convert job description sections to structured Markdown.
     * This method attempts to identify common job description sections
     * and format them consistently.
     * 
     * @param doc JSoup Document containing the job page
     * @param possibleSelectors Array of CSS selectors to try for finding description content
     * @return Structured Markdown with identified sections
     */
    public String extractStructuredDescription(Document doc, String... possibleSelectors) {
        if (doc == null) {
            return null;
        }
        
        StringBuilder description = new StringBuilder();
        
        // Try to find the main description element
        Element descriptionElement = null;
        for (String selector : possibleSelectors) {
            descriptionElement = doc.selectFirst(selector);
            if (descriptionElement != null) {
                break;
            }
        }
        
        if (descriptionElement == null) {
            logger.warn("Could not find description element using provided selectors");
            return null;
        }
        
        // Look for structured sections
        List<Section> sections = extractSections(descriptionElement);
        
        if (!sections.isEmpty()) {
            // We found structured content
            for (Section section : sections) {
                if (section.title != null && !section.title.trim().isEmpty()) {
                    description.append("## ").append(section.title).append("\n\n");
                }
                
                String sectionMarkdown = convertToMarkdown(section.content);
                if (sectionMarkdown != null && !sectionMarkdown.trim().isEmpty()) {
                    description.append(sectionMarkdown).append("\n\n");
                }
            }
        } else {
            // No structured sections found, convert the whole thing
            description.append(convertElementToMarkdown(descriptionElement));
        }
        
        return description.toString().trim();
    }
    
    /**
     * Preprocess HTML to clean up common issues before Markdown conversion
     */
    private String preprocessHtml(String html) {
        Document doc = Jsoup.parse(html);
        
        // Remove unwanted elements
        doc.select("script, style, nav, header, footer, .hidden, [style*='display:none'], [style*='display: none']").remove();
        
        // Remove empty paragraphs and divs
        doc.select("p:empty, div:empty, span:empty").remove();
        
        // Convert common patterns to more semantic HTML
        Elements elements = doc.select("*");
        for (Element element : elements) {
            String text = element.ownText();
            
            // Convert text that looks like headers
            if (isLikelyHeader(text, element)) {
                element.tagName("h3");
            }
            
            // Clean up excessive whitespace in text nodes
            if (!text.trim().isEmpty()) {
                element.text(text.replaceAll("\\s+", " ").trim());
            }
        }
        
        // Normalize list structures
        normalizeListStructures(doc);
        
        return doc.body().html();
    }
    
    /**
     * Post-process Markdown to improve readability
     */
    private String postProcessMarkdown(String markdown) {
        if (markdown == null) {
            return null;
        }
        
        String processed = markdown;
        
        // Clean up excessive newlines
        processed = MULTIPLE_NEWLINES.matcher(processed).replaceAll("\n\n");
        
        // Remove trailing spaces
        processed = TRAILING_SPACES.matcher(processed).replaceAll("");
        
        // Remove empty headers
        processed = EMPTY_HEADERS.matcher(processed).replaceAll("");
        
        // Remove duplicate consecutive headers
        processed = DUPLICATE_HEADERS.matcher(processed).replaceAll("$1");
        
        // Ensure proper spacing around headers
        processed = processed.replaceAll("(^|\\n)(#+\\s+[^\\n]+)(\\n)([^\\n#])", "$1$2$3$3$4");
        
        // Clean up list formatting
        processed = processed.replaceAll("(\\n|^)(\\*|-|\\+|\\d+\\.)\\s+\\n", "$1$2 ");
        
        // Ensure sections are properly separated
        processed = processed.replaceAll("(\\n## [^\\n]+\\n)([^\\n])", "$1\\n$2");
        
        return processed.trim();
    }
    
    /**
     * Extract structured sections from the description element
     */
    private List<Section> extractSections(Element element) {
        List<Section> sections = new ArrayList<>();
        
        // Look for headers that indicate sections
        Elements headers = element.select("h1, h2, h3, h4, h5, h6, .section-header, .job-section-title");
        
        if (headers.isEmpty()) {
            // Look for text patterns that might be headers
            Elements allElements = element.select("*");
            for (Element el : allElements) {
                if (isLikelyHeader(el.ownText(), el)) {
                    headers.add(el);
                }
            }
        }
        
        if (headers.isEmpty()) {
            return sections; // No structured content found
        }
        
        for (int i = 0; i < headers.size(); i++) {
            Element header = headers.get(i);
            String title = header.text().trim();
            
            // Find content between this header and the next one
            Elements nextElements = new Elements();
            Element current = header.nextElementSibling();
            Element nextHeader = i + 1 < headers.size() ? headers.get(i + 1) : null;
            
            while (current != null && current != nextHeader) {
                nextElements.add(current);
                current = current.nextElementSibling();
            }
            
            if (!nextElements.isEmpty()) {
                StringBuilder contentHtml = new StringBuilder();
                for (Element contentElement : nextElements) {
                    contentHtml.append(contentElement.outerHtml()).append("\n");
                }
                
                sections.add(new Section(title, contentHtml.toString()));
            }
        }
        
        return sections;
    }
    
    /**
     * Check if text and element characteristics suggest it's a header
     */
    private boolean isLikelyHeader(String text, Element element) {
        if (text == null || text.trim().isEmpty() || text.length() > 100) {
            return false;
        }
        
        // Don't convert elements that are already in lists or certain contexts
        Element parent = element.parent();
        if (parent != null) {
            String parentTag = parent.tagName().toLowerCase();
            // Skip if already in a list, table, or other structured content
            if (parentTag.equals("li") || parentTag.equals("ul") || parentTag.equals("ol") || 
                parentTag.equals("td") || parentTag.equals("th") || parentTag.equals("tr")) {
                return false;
            }
        }
        
        String trimmedText = text.trim();
        
        // Check for common header patterns - be more specific with keywords
        boolean hasHeaderKeywords = trimmedText.matches("(?i).*(responsibilities|qualifications|requirements|about|overview|description|duties|experience|education|benefits|what you.*|job summary|role overview|key requirements|minimum qualifications|preferred qualifications).*");
        boolean endsWithColon = trimmedText.endsWith(":");
        boolean isShort = trimmedText.length() < 60;
        boolean hasCapitalization = trimmedText.matches(".*[A-Z].*[A-Z].*") || Character.isUpperCase(trimmedText.charAt(0));
        
        // Check element styling
        String className = element.className().toLowerCase();
        boolean hasHeaderClass = className.contains("title") || className.contains("header") || className.contains("section");
        
        return (hasHeaderKeywords || endsWithColon) && isShort && (hasCapitalization || hasHeaderClass);
    }
    
    /**
     * Normalize list structures in the document
     */
    private void normalizeListStructures(Document doc) {
        // Convert nested divs with bullet-like content to proper lists
        Elements possibleLists = doc.select("div");
        
        for (Element div : possibleLists) {
            Elements children = div.children();
            if (children.size() > 1) {
                boolean allLikeListItems = true;
                
                for (Element child : children) {
                    String text = child.text().trim();
                    if (!text.startsWith("•") && !text.startsWith("-") && !text.startsWith("*") && 
                        !text.matches("^\\d+\\.\\s.*") && !text.matches("^[a-zA-Z]\\)\\s.*")) {
                        allLikeListItems = false;
                        break;
                    }
                }
                
                if (allLikeListItems) {
                    // Convert to proper list
                    Element ul = doc.createElement("ul");
                    for (Element child : children) {
                        Element li = doc.createElement("li");
                        String text = child.text().trim();
                        // Remove bullet characters
                        text = text.replaceFirst("^[•\\-*]\\s*", "").replaceFirst("^\\d+\\.\\s*", "").replaceFirst("^[a-zA-Z]\\)\\s*", "");
                        li.text(text);
                        ul.appendChild(li);
                    }
                    div.replaceWith(ul);
                }
            }
        }
    }
    
    /**
     * Fallback method to extract plain text if Markdown conversion fails
     */
    private String extractPlainTextFallback(String htmlContent) {
        try {
            Document doc = Jsoup.parse(htmlContent);
            doc.select("script, style, nav, header, footer").remove();
            
            String text = doc.text();
            return text.replaceAll("\\s+", " ").trim();
        } catch (Exception e) {
            logger.error("Even plain text extraction failed", e);
            return htmlContent; // Return original as last resort
        }
    }
    
    /**
     * Helper class to represent a section of content
     */
    private static class Section {
        final String title;
        final String content;
        
        Section(String title, String content) {
            this.title = title;
            this.content = content;
        }
    }
} 