package com.eservices.workflow.infrastructure.messaging;

import com.eservices.common.outbox.OutboxEvent;
import com.eservices.common.outbox.OutboxEventRepository;
import com.eservices.workflow.domain.event.TaskCompletedEvent;
import com.eservices.workflow.domain.event.TaskCreatedEvent;
import com.eservices.workflow.domain.event.WorkflowCompletedEvent;
import com.eservices.workflow.domain.event.WorkflowDeployedEvent;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class WorkflowEventPublisher {

    private final OutboxEventRepository outboxRepository;
    private final ObjectMapper objectMapper;

    public void publishWorkflowDeployed(WorkflowDeployedEvent event) {
        try {
            OutboxEvent outbox = new OutboxEvent();
            outbox.setAggregateType("WorkflowDefinition");
            outbox.setAggregateId(event.getWorkflowDefinitionId().toString());
            outbox.setEventType("workflow.definition.deployed");
            outbox.setTopic("workflow.definition.deployed");
            outbox.setPayload(objectMapper.writeValueAsString(event));
            outboxRepository.save(outbox);
            log.info("Published WorkflowDeployedEvent for definition {}", event.getWorkflowDefinitionId());
        } catch (Exception e) {
            log.error("Failed to publish WorkflowDeployedEvent for definition {}", event.getWorkflowDefinitionId(), e);
        }
    }

    public void publishTaskCreated(TaskCreatedEvent event) {
        try {
            OutboxEvent outbox = new OutboxEvent();
            outbox.setAggregateType("UserTask");
            outbox.setAggregateId(event.getTaskId());
            outbox.setEventType("workflow.task.created");
            outbox.setTopic("workflow.task.created");
            outbox.setPayload(objectMapper.writeValueAsString(event));
            outboxRepository.save(outbox);
            log.info("Published TaskCreatedEvent for task {}", event.getTaskId());
        } catch (Exception e) {
            log.error("Failed to publish TaskCreatedEvent for task {}", event.getTaskId(), e);
        }
    }

    public void publishTaskCompleted(TaskCompletedEvent event) {
        try {
            OutboxEvent outbox = new OutboxEvent();
            outbox.setAggregateType("UserTask");
            outbox.setAggregateId(event.getTaskId());
            outbox.setEventType("workflow.task.completed");
            outbox.setTopic("workflow.task.completed");
            outbox.setPayload(objectMapper.writeValueAsString(event));
            outboxRepository.save(outbox);
            log.info("Published TaskCompletedEvent for task {}", event.getTaskId());
        } catch (Exception e) {
            log.error("Failed to publish TaskCompletedEvent for task {}", event.getTaskId(), e);
        }
    }

    public void publishWorkflowCompleted(WorkflowCompletedEvent event) {
        try {
            OutboxEvent outbox = new OutboxEvent();
            outbox.setAggregateType("WorkflowInstance");
            outbox.setAggregateId(event.getWorkflowInstanceId().toString());
            outbox.setEventType("workflow.instance.completed");
            outbox.setTopic("workflow.instance.completed");
            outbox.setPayload(objectMapper.writeValueAsString(event));
            outboxRepository.save(outbox);
            log.info("Published WorkflowCompletedEvent for instance {}", event.getWorkflowInstanceId());
        } catch (Exception e) {
            log.error("Failed to publish WorkflowCompletedEvent for instance {}", event.getWorkflowInstanceId(), e);
        }
    }
}
