package com.eservices.workflow.application.service;

import com.eservices.workflow.application.dto.StartWorkflowRequest;
import com.eservices.workflow.application.dto.WorkflowInstanceDto;
import com.eservices.workflow.application.mapper.WorkflowMapper;
import com.eservices.workflow.domain.model.WorkflowDefinition;
import com.eservices.workflow.domain.model.WorkflowDefinitionStatus;
import com.eservices.workflow.domain.model.WorkflowInstance;
import com.eservices.workflow.domain.model.WorkflowInstanceStatus;
import com.eservices.workflow.domain.repository.WorkflowDefinitionRepository;
import com.eservices.workflow.domain.repository.WorkflowInstanceRepository;
import com.eservices.workflow.infrastructure.adapter.CamundaEngineAdapter;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class WorkflowInstanceService {

    private final WorkflowInstanceRepository instanceRepository;
    private final WorkflowDefinitionRepository definitionRepository;
    private final CamundaEngineAdapter camundaEngineAdapter;
    private final WorkflowMapper workflowMapper;
    private final ObjectMapper objectMapper;

    @Transactional
    public WorkflowInstanceDto startWorkflow(StartWorkflowRequest request) {
        WorkflowDefinition definition = definitionRepository.findById(request.getWorkflowDefinitionId())
                .orElseThrow(() -> new IllegalArgumentException("Workflow definition not found: " + request.getWorkflowDefinitionId()));

        if (definition.getStatus() != WorkflowDefinitionStatus.PUBLISHED) {
            throw new IllegalStateException("Workflow definition " + definition.getId() + " is not published. Current status: " + definition.getStatus());
        }

        Map<String, Object> variables = request.getVariables() != null ? new HashMap<>(request.getVariables()) : new HashMap<>();
        variables.put("caseId", request.getCaseId().toString());
        variables.put("applicantId", request.getApplicantId().toString());
        variables.put("serviceDefinitionId", request.getServiceDefinitionId().toString());

        String processInstanceId = camundaEngineAdapter.startProcess(
                definition.getProcessDefinitionKey(),
                request.getCaseId().toString(),
                variables
        );

        String variablesJson = null;
        try {
            variablesJson = objectMapper.writeValueAsString(request.getVariables());
        } catch (Exception e) {
            log.warn("Failed to serialize workflow variables", e);
        }

        WorkflowInstance instance = WorkflowInstance.builder()
                .workflowDefinitionId(definition.getId())
                .caseId(request.getCaseId())
                .processInstanceId(processInstanceId)
                .serviceDefinitionId(request.getServiceDefinitionId())
                .applicantId(request.getApplicantId())
                .status(WorkflowInstanceStatus.ACTIVE)
                .startedAt(Instant.now())
                .variables(variablesJson)
                .build();

        instance = instanceRepository.save(instance);
        log.info("Started workflow instance {} for case {} using definition {}",
                instance.getId(), request.getCaseId(), definition.getId());
        return workflowMapper.toInstanceDto(instance);
    }

    @Transactional(readOnly = true)
    public WorkflowInstanceDto getInstance(UUID id) {
        WorkflowInstance instance = findById(id);
        return workflowMapper.toInstanceDto(instance);
    }

    @Transactional(readOnly = true)
    public WorkflowInstanceDto getByCase(UUID caseId) {
        WorkflowInstance instance = instanceRepository.findByCaseId(caseId)
                .orElseThrow(() -> new IllegalArgumentException("Workflow instance not found for case: " + caseId));
        return workflowMapper.toInstanceDto(instance);
    }

    @Transactional(readOnly = true)
    public Page<WorkflowInstanceDto> listInstances(WorkflowInstanceStatus status, Pageable pageable) {
        if (status != null) {
            return instanceRepository.findByStatus(status, pageable)
                    .map(workflowMapper::toInstanceDto);
        }
        return instanceRepository.findAll(pageable)
                .map(workflowMapper::toInstanceDto);
    }

    @Transactional
    public void completeInstance(String processInstanceId) {
        WorkflowInstance instance = instanceRepository.findByProcessInstanceId(processInstanceId)
                .orElseThrow(() -> new IllegalArgumentException("Workflow instance not found for processInstanceId: " + processInstanceId));
        instance.setStatus(WorkflowInstanceStatus.COMPLETED);
        instance.setCompletedAt(Instant.now());
        instanceRepository.save(instance);
        log.info("Completed workflow instance {} for processInstanceId={}", instance.getId(), processInstanceId);
    }

    private WorkflowInstance findById(UUID id) {
        return instanceRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Workflow instance not found: " + id));
    }
}
