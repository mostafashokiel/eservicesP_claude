package com.eservices.workflow.infrastructure.messaging;

import com.eservices.workflow.application.dto.StartWorkflowRequest;
import com.eservices.workflow.application.service.WorkflowInstanceService;
import com.eservices.workflow.domain.model.WorkflowDefinition;
import com.eservices.workflow.domain.model.WorkflowDefinitionStatus;
import com.eservices.workflow.domain.repository.WorkflowDefinitionRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class CaseEventConsumer {

    private final WorkflowDefinitionRepository definitionRepository;
    private final WorkflowInstanceService instanceService;
    private final ObjectMapper objectMapper;

    @KafkaListener(topics = "case.application.submitted", groupId = "workflow-engine")
    public void onCaseSubmitted(String message) {
        try {
            log.info("Received case.application.submitted event");
            JsonNode event = objectMapper.readTree(message);

            UUID serviceDefinitionId = UUID.fromString(event.get("serviceDefinitionId").asText());
            UUID caseId = UUID.fromString(event.get("caseId").asText());
            UUID applicantId = UUID.fromString(event.get("applicantId").asText());

            Optional<WorkflowDefinition> publishedDef = definitionRepository
                    .findByServiceDefinitionIdAndStatus(serviceDefinitionId, WorkflowDefinitionStatus.PUBLISHED);

            if (publishedDef.isPresent()) {
                WorkflowDefinition definition = publishedDef.get();
                StartWorkflowRequest request = StartWorkflowRequest.builder()
                        .workflowDefinitionId(definition.getId())
                        .caseId(caseId)
                        .serviceDefinitionId(serviceDefinitionId)
                        .applicantId(applicantId)
                        .variables(new HashMap<>())
                        .build();

                instanceService.startWorkflow(request);
                log.info("Started workflow for case {} using definition {}", caseId, definition.getId());
            } else {
                log.warn("No published workflow definition found for serviceDefinitionId={}", serviceDefinitionId);
            }
        } catch (Exception e) {
            log.error("Failed to process case.application.submitted event", e);
        }
    }
}
