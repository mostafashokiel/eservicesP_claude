package com.eservices.workflow.api;

import com.eservices.common.api.ApiResponse;
import com.eservices.workflow.application.dto.ClaimTaskRequest;
import com.eservices.workflow.application.dto.CompleteTaskRequest;
import com.eservices.workflow.application.dto.UserTaskDto;
import com.eservices.workflow.application.service.UserTaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/workflow/tasks")
@RequiredArgsConstructor
public class UserTaskController {

    private final UserTaskService taskService;

    @GetMapping("/by-group/{candidateGroup}")
    public ResponseEntity<ApiResponse<Page<UserTaskDto>>> listByCandidateGroup(
            @PathVariable String candidateGroup,
            @PageableDefault(size = 20) Pageable pageable) {
        Page<UserTaskDto> page = taskService.listByCandidateGroup(candidateGroup, pageable);
        return ResponseEntity.ok(ApiResponse.ok(page));
    }

    @GetMapping("/by-assignee/{assignee}")
    public ResponseEntity<ApiResponse<Page<UserTaskDto>>> listByAssignee(
            @PathVariable String assignee,
            @PageableDefault(size = 20) Pageable pageable) {
        Page<UserTaskDto> page = taskService.listByAssignee(assignee, pageable);
        return ResponseEntity.ok(ApiResponse.ok(page));
    }

    @GetMapping("/{taskId}")
    public ResponseEntity<ApiResponse<UserTaskDto>> getByTaskId(@PathVariable String taskId) {
        UserTaskDto dto = taskService.getByTaskId(taskId);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @PostMapping("/{taskId}/claim")
    public ResponseEntity<ApiResponse<UserTaskDto>> claimTask(
            @PathVariable String taskId,
            @Valid @RequestBody ClaimTaskRequest request) {
        UserTaskDto dto = taskService.claimTask(taskId, request);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @PostMapping("/{taskId}/complete")
    public ResponseEntity<ApiResponse<UserTaskDto>> completeTask(
            @PathVariable String taskId,
            @Valid @RequestBody CompleteTaskRequest request) {
        UserTaskDto dto = taskService.completeTask(taskId, request);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }
}
