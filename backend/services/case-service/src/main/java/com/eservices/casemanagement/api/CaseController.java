package com.eservices.casemanagement.api;

import com.eservices.casemanagement.application.dto.*;
import com.eservices.casemanagement.application.service.CaseApplicationService;
import com.eservices.casemanagement.domain.model.CaseStatus;
import com.eservices.common.api.ApiResponse;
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
@RequestMapping("/api/v1/cases")
@RequiredArgsConstructor
public class CaseController {

    private final CaseApplicationService caseService;

    @PostMapping
    public ResponseEntity<ApiResponse<CaseApplicationDto>> createCase(
            @Valid @RequestBody CreateCaseRequest request) {
        CaseApplicationDto dto = caseService.createCase(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(dto));
    }

    @PostMapping("/{id}/submit")
    public ResponseEntity<ApiResponse<CaseApplicationDto>> submitCase(
            @PathVariable UUID id,
            @RequestParam UUID actorId,
            @RequestParam String actorName) {
        CaseApplicationDto dto = caseService.submitCase(id, actorId, actorName);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @PostMapping("/{id}/transition")
    public ResponseEntity<ApiResponse<CaseApplicationDto>> transitionCase(
            @PathVariable UUID id,
            @Valid @RequestBody TransitionRequest request) {
        CaseApplicationDto dto = caseService.transitionCase(id, request);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CaseApplicationDto>> getCase(@PathVariable UUID id) {
        CaseApplicationDto dto = caseService.getById(id);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @GetMapping("/ref/{referenceNumber}")
    public ResponseEntity<ApiResponse<CaseApplicationDto>> getCaseByRef(
            @PathVariable String referenceNumber) {
        CaseApplicationDto dto = caseService.getByReferenceNumber(referenceNumber);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<CaseApplicationDto>>> listCases(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) UUID applicantId,
            @RequestParam(required = false) UUID serviceId,
            @PageableDefault(size = 20) Pageable pageable) {
        CaseStatus caseStatus = status != null ? CaseStatus.valueOf(status) : null;
        Page<CaseApplicationDto> page = caseService.listCases(caseStatus, applicantId, serviceId, pageable);
        return ResponseEntity.ok(ApiResponse.ok(page));
    }

    @GetMapping("/assigned/{officerId}")
    public ResponseEntity<ApiResponse<Page<CaseApplicationDto>>> listByOfficer(
            @PathVariable UUID officerId,
            @PageableDefault(size = 20) Pageable pageable) {
        Page<CaseApplicationDto> page = caseService.listByOfficer(officerId, pageable);
        return ResponseEntity.ok(ApiResponse.ok(page));
    }

    @GetMapping("/statistics")
    public ResponseEntity<ApiResponse<CaseStatisticsDto>> getStatistics() {
        CaseStatisticsDto stats = caseService.getStatistics();
        return ResponseEntity.ok(ApiResponse.ok(stats));
    }
}
