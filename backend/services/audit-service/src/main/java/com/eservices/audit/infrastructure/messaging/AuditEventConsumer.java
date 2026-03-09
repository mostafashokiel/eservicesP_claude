package com.eservices.audit.infrastructure.messaging;

import com.eservices.audit.application.service.AuditService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class AuditEventConsumer {

    private final AuditService auditService;
    private final ObjectMapper objectMapper;

    @KafkaListener(topics = {
            "case.application.status_changed",
            "payment.transaction.completed",
            "iam.user.created",
            "iam.user.role_changed",
            "notification.sent"
    }, groupId = "audit-service")
    public void consumeEvent(ConsumerRecord<String, String> record) {
        try {
            String topic = record.topic();
            String[] topicParts = topic.split("\\.");

            // Extract domain from topic name (first segment)
            String domain = topicParts.length > 0 ? topicParts[0] : "unknown";

            // Extract action type from topic (last segment)
            String actionType = topicParts.length > 0 ? topicParts[topicParts.length - 1] : "unknown";

            // Extract event type as the full topic name
            String eventType = topic;

            // Generate a unique event ID
            String eventId = UUID.randomUUID().toString();

            // Try to parse the event payload for additional fields
            String resourceId = record.key();
            String resourceType = topicParts.length > 1 ? topicParts[1] : null;
            String actorId = null;
            String actorRole = null;
            String beforeSnapshot = null;
            String afterSnapshot = null;

            if (record.value() != null) {
                try {
                    JsonNode payload = objectMapper.readTree(record.value());

                    if (payload.has("eventId")) {
                        eventId = payload.get("eventId").asText();
                    }
                    if (payload.has("actorId")) {
                        actorId = payload.get("actorId").asText();
                    }
                    if (payload.has("actorRole")) {
                        actorRole = payload.get("actorRole").asText();
                    }
                    if (payload.has("resourceId")) {
                        resourceId = payload.get("resourceId").asText();
                    }
                    if (payload.has("resourceType")) {
                        resourceType = payload.get("resourceType").asText();
                    }
                    if (payload.has("before")) {
                        beforeSnapshot = objectMapper.writeValueAsString(payload.get("before"));
                    }
                    if (payload.has("after")) {
                        afterSnapshot = objectMapper.writeValueAsString(payload.get("after"));
                    }
                } catch (Exception e) {
                    // If value is not valid JSON, store the raw value as after snapshot
                    afterSnapshot = record.value();
                }
            }

            auditService.recordEvent(
                    eventId, eventType, domain,
                    resourceId, resourceType,
                    actorId, actorRole,
                    actionType, beforeSnapshot, afterSnapshot
            );

            log.info("Audit: recorded event from topic={}, key={}", topic, record.key());

        } catch (Exception e) {
            log.error("Failed to process audit event from topic={}, key={}: {}",
                    record.topic(), record.key(), e.getMessage(), e);
        }
    }
}
