package com.eservices.metadata.application.service;

import com.eservices.metadata.application.dto.*;
import com.eservices.metadata.application.mapper.WorkflowDefinitionMapper;
import com.eservices.metadata.domain.model.ServiceDefinition;
import com.eservices.metadata.domain.model.WorkflowDefinition;
import com.eservices.metadata.domain.repository.ServiceDefinitionRepository;
import com.eservices.metadata.domain.repository.WorkflowDefinitionRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class WorkflowDefinitionService {

    private final ServiceDefinitionRepository serviceRepository;
    private final WorkflowDefinitionRepository workflowRepository;
    private final WorkflowDefinitionMapper mapper;

    public WorkflowDefinitionDto create(UUID serviceId, CreateWorkflowDefinitionRequest request) {
        ServiceDefinition service = findServiceOrThrow(serviceId);
        WorkflowDefinition workflow = mapper.toEntity(request);
        workflow.setServiceDefinition(service);
        workflow = workflowRepository.save(workflow);
        log.info("Created workflow '{}' for service {}", workflow.getWorkflowCode(), serviceId);
        return mapper.toDto(workflow);
    }

    @Transactional(readOnly = true)
    public List<WorkflowDefinitionDto> list(UUID serviceId) {
        assertServiceExists(serviceId);
        return mapper.toDtoList(workflowRepository.findByServiceDefinitionId(serviceId));
    }

    @Transactional(readOnly = true)
    public WorkflowDefinitionDto getById(UUID id) {
        return workflowRepository.findById(id)
                .map(mapper::toDto)
                .orElseThrow(() -> new EntityNotFoundException("WorkflowDefinition not found: " + id));
    }

    public WorkflowDefinitionDto update(UUID serviceId, UUID workflowId, UpdateWorkflowDefinitionRequest request) {
        assertServiceExists(serviceId);
        WorkflowDefinition workflow = workflowRepository.findById(workflowId)
                .orElseThrow(() -> new EntityNotFoundException("WorkflowDefinition not found: " + workflowId));
        mapper.updateEntity(request, workflow);
        workflow = workflowRepository.save(workflow);
        log.info("Updated workflow {} in service {}", workflowId, serviceId);
        return mapper.toDto(workflow);
    }

    public void delete(UUID serviceId, UUID workflowId) {
        assertServiceExists(serviceId);
        if (!workflowRepository.existsById(workflowId)) {
            throw new EntityNotFoundException("WorkflowDefinition not found: " + workflowId);
        }
        workflowRepository.deleteById(workflowId);
        log.info("Deleted workflow {} from service {}", workflowId, serviceId);
    }

    private ServiceDefinition findServiceOrThrow(UUID serviceId) {
        return serviceRepository.findById(serviceId)
                .orElseThrow(() -> new EntityNotFoundException("ServiceDefinition not found: " + serviceId));
    }

    private void assertServiceExists(UUID serviceId) {
        if (!serviceRepository.existsById(serviceId)) {
            throw new EntityNotFoundException("ServiceDefinition not found: " + serviceId);
        }
    }
}
