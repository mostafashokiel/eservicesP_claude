package com.eservices.notification.consumer;

import com.eservices.notification.domain.NotificationChannel;
import com.eservices.notification.dto.SendNotificationRequest;
import com.eservices.notification.service.NotificationService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class CaseEventConsumer {
    private final NotificationService notificationService;
    private final ObjectMapper objectMapper;

    private static final String MOCK_APPLICANT_EMAIL = "applicant@example.com";

    @KafkaListener(topics = "case.application.submitted", groupId = "notification-service",
            properties = {"spring.json.value.default.type=com.fasterxml.jackson.databind.JsonNode"})
    public void onCaseSubmitted(JsonNode event) {
        try {
            String referenceNumber = event.path("referenceNumber").asText();
            String caseId = event.path("caseId").asText();
            log.info("Received CaseSubmittedEvent: caseId={}, ref={}", caseId, referenceNumber);

            Map<String, String> variables = new HashMap<>();
            variables.put("referenceNumber", referenceNumber);

            notificationService.send(SendNotificationRequest.builder()
                    .templateCode("CASE_SUBMITTED")
                    .channel(NotificationChannel.EMAIL.name())
                    .recipient(MOCK_APPLICANT_EMAIL)
                    .language("en")
                    .referenceType("CASE")
                    .referenceId(caseId)
                    .variables(variables)
                    .build());
        } catch (Exception e) {
            log.error("Error processing CaseSubmittedEvent: {}", e.getMessage(), e);
        }
    }

    @KafkaListener(topics = "case.application.status_changed", groupId = "notification-service",
            properties = {"spring.json.value.default.type=com.fasterxml.jackson.databind.JsonNode"})
    public void onCaseStatusChanged(JsonNode event) {
        try {
            String referenceNumber = event.path("referenceNumber").asText();
            String caseId = event.path("caseId").asText();
            String previousStatus = event.path("previousStatus").asText();
            String newStatus = event.path("newStatus").asText();
            log.info("Received CaseStatusChangedEvent: caseId={}, {} -> {}", caseId, previousStatus, newStatus);

            Map<String, String> variables = new HashMap<>();
            variables.put("referenceNumber", referenceNumber);
            variables.put("previousStatus", previousStatus);
            variables.put("newStatus", newStatus);

            notificationService.send(SendNotificationRequest.builder()
                    .templateCode("CASE_STATUS_CHANGED")
                    .channel(NotificationChannel.EMAIL.name())
                    .recipient(MOCK_APPLICANT_EMAIL)
                    .language("en")
                    .referenceType("CASE")
                    .referenceId(caseId)
                    .variables(variables)
                    .build());
        } catch (Exception e) {
            log.error("Error processing CaseStatusChangedEvent: {}", e.getMessage(), e);
        }
    }
}
