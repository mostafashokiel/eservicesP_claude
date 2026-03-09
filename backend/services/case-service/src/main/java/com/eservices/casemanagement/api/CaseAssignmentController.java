package com.eservices.casemanagement.api;

import com.eservices.casemanagement.application.dto.CaseAssignmentDto;
import com.eservices.casemanagement.application.dto.CreateAssignmentRequest;
import com.eservices.casemanagement.application.service.CaseAssignmentService;
import com.eservices.common.api.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/cases/{caseId}/assignments")
@RequiredArgsConstructor
public class CaseAssignmentController {

    private final CaseAssignmentService assignmentService;

    @PostMapping
    public ResponseEntity<ApiResponse<CaseAssignmentDto>> assignOfficer(
            @PathVariable UUID caseId,
            @Valid @RequestBody CreateAssignmentRequest request) {
        CaseAssignmentDto dto = assignmentService.assignOfficer(caseId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(dto));
    }

    @DeleteMapping("/{assignmentId}")
    public ResponseEntity<Void> unassignOfficer(
            @PathVariable UUID caseId,
            @PathVariable UUID assignmentId) {
        assignmentService.unassignOfficer(caseId, assignmentId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<CaseAssignmentDto>>> listAssignments(@PathVariable UUID caseId) {
        List<CaseAssignmentDto> assignments = assignmentService.listActiveAssignments(caseId);
        return ResponseEntity.ok(ApiResponse.ok(assignments));
    }
}
