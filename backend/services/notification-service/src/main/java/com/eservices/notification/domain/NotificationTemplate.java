package com.eservices.notification.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UuidGenerator;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Entity
@Table(name = "notification_template")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class NotificationTemplate {
    private static final Pattern VARIABLE_PATTERN = Pattern.compile("\\{\\{(\\w+)}}");

    @Id
    @UuidGenerator
    private UUID id;

    @Column(name = "template_code", nullable = false)
    private String templateCode;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private NotificationChannel channel;

    @Column(name = "subject_en")
    private String subjectEn;

    @Column(name = "subject_ar")
    private String subjectAr;

    @Column(name = "body_en", nullable = false)
    private String bodyEn;

    @Column(name = "body_ar", nullable = false)
    private String bodyAr;

    @Builder.Default
    private boolean active = true;

    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at")
    private Instant updatedAt;

    @Version
    private Long version;

    @PrePersist
    protected void onCreate() {
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public String renderSubject(String language, Map<String, String> variables) {
        String template = "ar".equalsIgnoreCase(language) ? subjectAr : subjectEn;
        return template != null ? substituteVariables(template, variables) : null;
    }

    public String renderBody(String language, Map<String, String> variables) {
        String template = "ar".equalsIgnoreCase(language) ? bodyAr : bodyEn;
        return substituteVariables(template, variables);
    }

    private String substituteVariables(String template, Map<String, String> variables) {
        Matcher matcher = VARIABLE_PATTERN.matcher(template);
        StringBuilder sb = new StringBuilder();
        while (matcher.find()) {
            String key = matcher.group(1);
            String value = variables.getOrDefault(key, "{{" + key + "}}");
            matcher.appendReplacement(sb, Matcher.quoteReplacement(value));
        }
        matcher.appendTail(sb);
        return sb.toString();
    }
}
