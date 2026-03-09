package com.eservices.workflow.application.service;

import com.eservices.workflow.application.dto.CreateWorkflowDefinitionRequest;
import com.eservices.workflow.application.dto.WorkflowDefinitionDto;
import com.eservices.workflow.application.mapper.WorkflowMapper;
import com.eservices.workflow.domain.event.WorkflowDeployedEvent;
import com.eservices.workflow.domain.model.WorkflowDefinition;
import com.eservices.workflow.domain.model.WorkflowDefinitionStatus;
import com.eservices.workflow.domain.repository.WorkflowDefinitionRepository;
import com.eservices.workflow.domain.service.WorkflowDomainService;
import com.eservices.workflow.infrastructure.adapter.CamundaEngineAdapter;
import com.eservices.workflow.infrastructure.messaging.WorkflowEventPublisher;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class WorkflowDefinitionService {

    private final WorkflowDefinitionRepository definitionRepository;
    private final WorkflowDomainService domainService;
    private final CamundaEngineAdapter camundaEngineAdapter;
    private final WorkflowEventPublisher eventPublisher;
    private final WorkflowMapper workflowMapper;

    @Transactional
    public WorkflowDefinitionDto createDefinition(CreateWorkflowDefinitionRequest request) {
        domainService.validateBpmnXml(request.getBpmnXml());

        WorkflowDefinition definition = WorkflowDefinition.builder()
                .serviceDefinitionId(request.getServiceDefinitionId())
                .name(request.getName())
                .description(request.getDescription())
                .bpmnXml(request.getBpmnXml())
                .versionTag(request.getVersionTag())
                .status(WorkflowDefinitionStatus.DRAFT)
                .build();

        definition = definitionRepository.save(definition);
        log.info("Created workflow definition {} with name '{}'", definition.getId(), definition.getName());
        return workflowMapper.toDto(definition);
    }

    @Transactional(readOnly = true)
    public WorkflowDefinitionDto getById(UUID id) {
        WorkflowDefinition definition = findById(id);
        return workflowMapper.toDto(definition);
    }

    @Transactional(readOnly = true)
    public List<WorkflowDefinitionDto> listByServiceDefinition(UUID serviceDefinitionId) {
        List<WorkflowDefinition> definitions = definitionRepository.findByServiceDefinitionId(serviceDefinitionId);
        return workflowMapper.toDtoList(definitions);
    }

    @Transactional
    public WorkflowDefinitionDto deployWorkflow(UUID definitionId) {
        WorkflowDefinition definition = findById(definitionId);

        if (!domainService.canPublish(definition)) {
            throw new IllegalStateException("Workflow definition " + definitionId + " cannot be published. Current status: " + definition.getStatus());
        }

        Map<String, String> deploymentResult = camundaEngineAdapter.deployProcess(
                definition.getName(), definition.getBpmnXml());

        definition.setDeploymentId(deploymentResult.get("deploymentId"));
        definition.setProcessDefinitionKey(deploymentResult.get("processDefinitionKey"));
        definition.setStatus(WorkflowDefinitionStatus.PUBLISHED);
        definition = definitionRepository.save(definition);

        WorkflowDeployedEvent event = WorkflowDeployedEvent.builder()
                .workflowDefinitionId(definition.getId())
                .processDefinitionKey(definition.getProcessDefinitionKey())
                .serviceDefinitionId(definition.getServiceDefinitionId())
                .deploymentId(definition.getDeploymentId())
                .build();
        eventPublisher.publishWorkflowDeployed(event);

        log.info("Deployed workflow definition {} with processDefinitionKey={}",
                definitionId, definition.getProcessDefinitionKey());
        return workflowMapper.toDto(definition);
    }

    @Transactional
    public WorkflowDefinitionDto deprecateWorkflow(UUID definitionId) {
        WorkflowDefinition definition = findById(definitionId);

        if (definition.getStatus() != WorkflowDefinitionStatus.PUBLISHED) {
            throw new IllegalStateException("Only PUBLISHED workflow definitions can be deprecated. Current status: " + definition.getStatus());
        }

        definition.setStatus(WorkflowDefinitionStatus.DEPRECATED);
        definition = definitionRepository.save(definition);
        log.info("Deprecated workflow definition {}", definitionId);
        return workflowMapper.toDto(definition);
    }

    private WorkflowDefinition findById(UUID id) {
        return definitionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Workflow definition not found: " + id));
    }
}
