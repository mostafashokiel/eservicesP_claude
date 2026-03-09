package com.eservices.workflow.application.service;

import com.eservices.workflow.application.dto.CreateWorkflowDefinitionRequest;
import com.eservices.workflow.application.dto.WorkflowDefinitionDto;
import com.eservices.workflow.application.mapper.WorkflowMapper;
import com.eservices.workflow.domain.model.WorkflowDefinition;
import com.eservices.workflow.domain.model.WorkflowDefinitionStatus;
import com.eservices.workflow.domain.repository.WorkflowDefinitionRepository;
import com.eservices.workflow.domain.service.WorkflowDomainService;
import com.eservices.workflow.infrastructure.adapter.CamundaEngineAdapter;
import com.eservices.workflow.infrastructure.messaging.WorkflowEventPublisher;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class WorkflowDefinitionServiceTest {

    @Mock
    private WorkflowDefinitionRepository definitionRepository;

    @Mock
    private WorkflowDomainService domainService;

    @Mock
    private CamundaEngineAdapter camundaEngineAdapter;

    @Mock
    private WorkflowEventPublisher eventPublisher;

    @Mock
    private WorkflowMapper workflowMapper;

    @InjectMocks
    private WorkflowDefinitionService definitionService;

    private UUID definitionId;
    private UUID serviceDefinitionId;
    private WorkflowDefinition definition;
    private WorkflowDefinitionDto definitionDto;

    @BeforeEach
    void setUp() {
        definitionId = UUID.randomUUID();
        serviceDefinitionId = UUID.randomUUID();

        definition = WorkflowDefinition.builder()
                .serviceDefinitionId(serviceDefinitionId)
                .name("Test Workflow")
                .description("Test description")
                .bpmnXml("<bpmn:definitions xmlns:bpmn=\"http://www.omg.org/spec/BPMN/20100524/MODEL\"><bpmn:process id=\"test\"/></bpmn:definitions>")
                .versionTag("1.0")
                .status(WorkflowDefinitionStatus.DRAFT)
                .build();
        definition.setId(definitionId);
        definition.setCreatedAt(Instant.now());
        definition.setUpdatedAt(Instant.now());

        definitionDto = WorkflowDefinitionDto.builder()
                .id(definitionId)
                .serviceDefinitionId(serviceDefinitionId)
                .name("Test Workflow")
                .description("Test description")
                .versionTag("1.0")
                .status("DRAFT")
                .build();
    }

    @Test
    void createDefinition_shouldSaveAndReturnDto() {
        CreateWorkflowDefinitionRequest request = CreateWorkflowDefinitionRequest.builder()
                .serviceDefinitionId(serviceDefinitionId)
                .name("Test Workflow")
                .description("Test description")
                .bpmnXml("<bpmn:definitions xmlns:bpmn=\"http://www.omg.org/spec/BPMN/20100524/MODEL\"><bpmn:process id=\"test\"/></bpmn:definitions>")
                .versionTag("1.0")
                .build();

        doNothing().when(domainService).validateBpmnXml(anyString());
        when(definitionRepository.save(any(WorkflowDefinition.class))).thenReturn(definition);
        when(workflowMapper.toDto(any(WorkflowDefinition.class))).thenReturn(definitionDto);

        WorkflowDefinitionDto result = definitionService.createDefinition(request);

        assertThat(result).isNotNull();
        assertThat(result.getName()).isEqualTo("Test Workflow");
        assertThat(result.getStatus()).isEqualTo("DRAFT");
        verify(domainService).validateBpmnXml(anyString());
        verify(definitionRepository).save(any(WorkflowDefinition.class));
    }

    @Test
    void getById_shouldReturnDto() {
        when(definitionRepository.findById(definitionId)).thenReturn(Optional.of(definition));
        when(workflowMapper.toDto(definition)).thenReturn(definitionDto);

        WorkflowDefinitionDto result = definitionService.getById(definitionId);

        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(definitionId);
        verify(definitionRepository).findById(definitionId);
    }

    @Test
    void getById_shouldThrowWhenNotFound() {
        UUID unknownId = UUID.randomUUID();
        when(definitionRepository.findById(unknownId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> definitionService.getById(unknownId))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Workflow definition not found");
    }

    @Test
    void deployWorkflow_shouldDeployAndPublish() {
        when(definitionRepository.findById(definitionId)).thenReturn(Optional.of(definition));
        when(domainService.canPublish(definition)).thenReturn(true);

        Map<String, String> deploymentResult = new HashMap<>();
        deploymentResult.put("deploymentId", "deploy-123");
        deploymentResult.put("processDefinitionKey", "process-key-1");
        when(camundaEngineAdapter.deployProcess(anyString(), anyString())).thenReturn(deploymentResult);
        when(definitionRepository.save(any(WorkflowDefinition.class))).thenReturn(definition);

        WorkflowDefinitionDto deployedDto = WorkflowDefinitionDto.builder()
                .id(definitionId)
                .status("PUBLISHED")
                .deploymentId("deploy-123")
                .processDefinitionKey("process-key-1")
                .build();
        when(workflowMapper.toDto(any(WorkflowDefinition.class))).thenReturn(deployedDto);

        WorkflowDefinitionDto result = definitionService.deployWorkflow(definitionId);

        assertThat(result).isNotNull();
        assertThat(result.getStatus()).isEqualTo("PUBLISHED");
        assertThat(result.getDeploymentId()).isEqualTo("deploy-123");
        verify(camundaEngineAdapter).deployProcess(anyString(), anyString());
        verify(eventPublisher).publishWorkflowDeployed(any());
    }

    @Test
    void deployWorkflow_shouldThrowWhenCannotPublish() {
        when(definitionRepository.findById(definitionId)).thenReturn(Optional.of(definition));
        when(domainService.canPublish(definition)).thenReturn(false);

        assertThatThrownBy(() -> definitionService.deployWorkflow(definitionId))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("cannot be published");
    }

    @Test
    void deprecateWorkflow_shouldSetStatusToDeprecated() {
        definition.setStatus(WorkflowDefinitionStatus.PUBLISHED);
        when(definitionRepository.findById(definitionId)).thenReturn(Optional.of(definition));
        when(definitionRepository.save(any(WorkflowDefinition.class))).thenReturn(definition);

        WorkflowDefinitionDto deprecatedDto = WorkflowDefinitionDto.builder()
                .id(definitionId)
                .status("DEPRECATED")
                .build();
        when(workflowMapper.toDto(any(WorkflowDefinition.class))).thenReturn(deprecatedDto);

        WorkflowDefinitionDto result = definitionService.deprecateWorkflow(definitionId);

        assertThat(result).isNotNull();
        assertThat(result.getStatus()).isEqualTo("DEPRECATED");
    }

    @Test
    void deprecateWorkflow_shouldThrowWhenNotPublished() {
        definition.setStatus(WorkflowDefinitionStatus.DRAFT);
        when(definitionRepository.findById(definitionId)).thenReturn(Optional.of(definition));

        assertThatThrownBy(() -> definitionService.deprecateWorkflow(definitionId))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Only PUBLISHED");
    }
}
