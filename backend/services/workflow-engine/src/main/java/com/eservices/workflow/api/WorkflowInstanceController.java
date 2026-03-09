package com.eservices.workflow.api;

import com.eservices.common.api.ApiResponse;
import com.eservices.workflow.application.dto.StartWorkflowRequest;
import com.eservices.workflow.application.dto.WorkflowInstanceDto;
import com.eservices.workflow.application.service.WorkflowInstanceService;
import com.eservices.workflow.domain.model.WorkflowInstanceStatus;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/workflow/instances")
@RequiredArgsConstructor
public class WorkflowInstanceController {

    private final WorkflowInstanceService instanceService;

    @PostMapping("/start")
    public ResponseEntity<ApiResponse<WorkflowInstanceDto>> startWorkflow(
            @Valid @RequestBody StartWorkflowRequest request) {
        WorkflowInstanceDto dto = instanceService.startWorkflow(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(dto));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<WorkflowInstanceDto>> getInstance(@PathVariable UUID id) {
        WorkflowInstanceDto dto = instanceService.getInstance(id);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @GetMapping("/by-case/{caseId}")
    public ResponseEntity<ApiResponse<WorkflowInstanceDto>> getByCase(@PathVariable UUID caseId) {
        WorkflowInstanceDto dto = instanceService.getByCase(caseId);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<WorkflowInstanceDto>>> listInstances(
            @RequestParam(required = false) String status,
            @PageableDefault(size = 20) Pageable pageable) {
        WorkflowInstanceStatus instanceStatus = status != null ? WorkflowInstanceStatus.valueOf(status) : null;
        Page<WorkflowInstanceDto> page = instanceService.listInstances(instanceStatus, pageable);
        return ResponseEntity.ok(ApiResponse.ok(page));
    }
}
