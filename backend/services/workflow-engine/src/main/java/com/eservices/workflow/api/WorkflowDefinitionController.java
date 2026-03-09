package com.eservices.workflow.api;

import com.eservices.common.api.ApiResponse;
import com.eservices.workflow.application.dto.CreateWorkflowDefinitionRequest;
import com.eservices.workflow.application.dto.WorkflowDefinitionDto;
import com.eservices.workflow.application.service.WorkflowDefinitionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/workflow/definitions")
@RequiredArgsConstructor
public class WorkflowDefinitionController {

    private final WorkflowDefinitionService definitionService;

    @PostMapping
    public ResponseEntity<ApiResponse<WorkflowDefinitionDto>> createDefinition(
            @Valid @RequestBody CreateWorkflowDefinitionRequest request) {
        WorkflowDefinitionDto dto = definitionService.createDefinition(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(dto));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<WorkflowDefinitionDto>> getById(@PathVariable UUID id) {
        WorkflowDefinitionDto dto = definitionService.getById(id);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @GetMapping("/by-service/{serviceDefinitionId}")
    public ResponseEntity<ApiResponse<List<WorkflowDefinitionDto>>> listByServiceDefinition(
            @PathVariable UUID serviceDefinitionId) {
        List<WorkflowDefinitionDto> dtos = definitionService.listByServiceDefinition(serviceDefinitionId);
        return ResponseEntity.ok(ApiResponse.ok(dtos));
    }

    @PostMapping("/{id}/deploy")
    public ResponseEntity<ApiResponse<WorkflowDefinitionDto>> deployWorkflow(@PathVariable UUID id) {
        WorkflowDefinitionDto dto = definitionService.deployWorkflow(id);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @PostMapping("/{id}/deprecate")
    public ResponseEntity<ApiResponse<WorkflowDefinitionDto>> deprecateWorkflow(@PathVariable UUID id) {
        WorkflowDefinitionDto dto = definitionService.deprecateWorkflow(id);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }
}
