package com.eservices.metadata.interfaces.rest;

import com.eservices.common.api.ApiResponse;
import com.eservices.metadata.application.dto.*;
import com.eservices.metadata.application.service.WorkflowDefinitionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/metadata/services/{serviceId}/workflows")
@RequiredArgsConstructor
public class WorkflowDefinitionController {

    private final WorkflowDefinitionService workflowService;

    @PostMapping
    public ResponseEntity<ApiResponse<WorkflowDefinitionDto>> create(
            @PathVariable UUID serviceId,
            @Valid @RequestBody CreateWorkflowDefinitionRequest request) {
        WorkflowDefinitionDto dto = workflowService.create(serviceId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(dto));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<WorkflowDefinitionDto>>> list(
            @PathVariable UUID serviceId) {
        List<WorkflowDefinitionDto> list = workflowService.list(serviceId);
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @GetMapping("/{workflowId}")
    public ResponseEntity<ApiResponse<WorkflowDefinitionDto>> getById(
            @PathVariable UUID serviceId, @PathVariable UUID workflowId) {
        WorkflowDefinitionDto dto = workflowService.getById(workflowId);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @PutMapping("/{workflowId}")
    public ResponseEntity<ApiResponse<WorkflowDefinitionDto>> update(
            @PathVariable UUID serviceId, @PathVariable UUID workflowId,
            @Valid @RequestBody UpdateWorkflowDefinitionRequest request) {
        WorkflowDefinitionDto dto = workflowService.update(serviceId, workflowId, request);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @DeleteMapping("/{workflowId}")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable UUID serviceId, @PathVariable UUID workflowId) {
        workflowService.delete(serviceId, workflowId);
        return ResponseEntity.ok(ApiResponse.<Void>ok(null));
    }
}
