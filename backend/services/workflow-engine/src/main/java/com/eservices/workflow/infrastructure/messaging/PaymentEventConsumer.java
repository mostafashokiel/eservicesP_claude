package com.eservices.workflow.infrastructure.messaging;

import com.eservices.workflow.infrastructure.adapter.CamundaEngineAdapter;
import com.eservices.workflow.domain.model.WorkflowInstance;
import com.eservices.workflow.domain.repository.WorkflowInstanceRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class PaymentEventConsumer {

    private final WorkflowInstanceRepository instanceRepository;
    private final CamundaEngineAdapter camundaEngineAdapter;
    private final ObjectMapper objectMapper;

    @KafkaListener(topics = "payment.transaction.completed", groupId = "workflow-engine")
    public void onPaymentCompleted(String message) {
        try {
            log.info("Received payment.transaction.completed event");
            JsonNode event = objectMapper.readTree(message);

            UUID caseId = UUID.fromString(event.get("caseId").asText());
            String transactionId = event.has("transactionId") ? event.get("transactionId").asText() : null;
            String paymentStatus = event.has("status") ? event.get("status").asText() : "COMPLETED";

            Optional<WorkflowInstance> instanceOpt = instanceRepository.findByCaseId(caseId);
            if (instanceOpt.isPresent()) {
                WorkflowInstance instance = instanceOpt.get();
                Map<String, Object> variables = new HashMap<>();
                variables.put("paymentStatus", paymentStatus);
                variables.put("transactionId", transactionId);

                camundaEngineAdapter.correlateMessage(
                        "PaymentCompleted",
                        instance.getCaseId().toString(),
                        variables
                );
                log.info("Correlated payment completion message for case {}", caseId);
            } else {
                log.warn("No workflow instance found for caseId={}", caseId);
            }
        } catch (Exception e) {
            log.error("Failed to process payment.transaction.completed event", e);
        }
    }
}
