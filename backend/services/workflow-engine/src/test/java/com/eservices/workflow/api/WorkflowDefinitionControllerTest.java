package com.eservices.workflow.api;

import com.eservices.workflow.application.dto.CreateWorkflowDefinitionRequest;
import com.eservices.workflow.application.dto.WorkflowDefinitionDto;
import com.eservices.workflow.application.service.WorkflowDefinitionService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.bean.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(WorkflowDefinitionController.class)
class WorkflowDefinitionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private WorkflowDefinitionService definitionService;

    @Test
    void createDefinition_shouldReturn201() throws Exception {
        UUID serviceDefId = UUID.randomUUID();
        UUID defId = UUID.randomUUID();

        CreateWorkflowDefinitionRequest request = CreateWorkflowDefinitionRequest.builder()
                .serviceDefinitionId(serviceDefId)
                .name("Test Workflow")
                .description("A test workflow")
                .bpmnXml("<bpmn/>")
                .versionTag("1.0")
                .build();

        WorkflowDefinitionDto responseDto = WorkflowDefinitionDto.builder()
                .id(defId)
                .serviceDefinitionId(serviceDefId)
                .name("Test Workflow")
                .description("A test workflow")
                .versionTag("1.0")
                .status("DRAFT")
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();

        when(definitionService.createDefinition(any(CreateWorkflowDefinitionRequest.class)))
                .thenReturn(responseDto);

        mockMvc.perform(post("/api/v1/workflow/definitions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.name").value("Test Workflow"))
                .andExpect(jsonPath("$.data.status").value("DRAFT"));
    }

    @Test
    void getById_shouldReturn200() throws Exception {
        UUID defId = UUID.randomUUID();

        WorkflowDefinitionDto responseDto = WorkflowDefinitionDto.builder()
                .id(defId)
                .name("Test Workflow")
                .status("PUBLISHED")
                .build();

        when(definitionService.getById(defId)).thenReturn(responseDto);

        mockMvc.perform(get("/api/v1/workflow/definitions/{id}", defId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value(defId.toString()))
                .andExpect(jsonPath("$.data.status").value("PUBLISHED"));
    }

    @Test
    void listByServiceDefinition_shouldReturn200() throws Exception {
        UUID serviceDefId = UUID.randomUUID();

        WorkflowDefinitionDto dto1 = WorkflowDefinitionDto.builder()
                .id(UUID.randomUUID())
                .serviceDefinitionId(serviceDefId)
                .name("Workflow 1")
                .status("DRAFT")
                .build();

        WorkflowDefinitionDto dto2 = WorkflowDefinitionDto.builder()
                .id(UUID.randomUUID())
                .serviceDefinitionId(serviceDefId)
                .name("Workflow 2")
                .status("PUBLISHED")
                .build();

        when(definitionService.listByServiceDefinition(serviceDefId))
                .thenReturn(List.of(dto1, dto2));

        mockMvc.perform(get("/api/v1/workflow/definitions/by-service/{serviceDefinitionId}", serviceDefId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.length()").value(2));
    }

    @Test
    void deployWorkflow_shouldReturn200() throws Exception {
        UUID defId = UUID.randomUUID();

        WorkflowDefinitionDto responseDto = WorkflowDefinitionDto.builder()
                .id(defId)
                .name("Test Workflow")
                .status("PUBLISHED")
                .deploymentId("deploy-123")
                .processDefinitionKey("process-key")
                .build();

        when(definitionService.deployWorkflow(defId)).thenReturn(responseDto);

        mockMvc.perform(post("/api/v1/workflow/definitions/{id}/deploy", defId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("PUBLISHED"))
                .andExpect(jsonPath("$.data.deploymentId").value("deploy-123"));
    }

    @Test
    void deprecateWorkflow_shouldReturn200() throws Exception {
        UUID defId = UUID.randomUUID();

        WorkflowDefinitionDto responseDto = WorkflowDefinitionDto.builder()
                .id(defId)
                .name("Test Workflow")
                .status("DEPRECATED")
                .build();

        when(definitionService.deprecateWorkflow(defId)).thenReturn(responseDto);

        mockMvc.perform(post("/api/v1/workflow/definitions/{id}/deprecate", defId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("DEPRECATED"));
    }

    @Test
    void createDefinition_shouldReturn400ForInvalidRequest() throws Exception {
        CreateWorkflowDefinitionRequest request = CreateWorkflowDefinitionRequest.builder()
                .name("")
                .build();

        mockMvc.perform(post("/api/v1/workflow/definitions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }
}
