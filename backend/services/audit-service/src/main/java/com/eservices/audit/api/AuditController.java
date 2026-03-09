package com.eservices.audit.api;

import com.eservices.audit.application.dto.AuditEntryDto;
import com.eservices.audit.application.dto.AuditExportRequest;
import com.eservices.audit.application.dto.AuditSearchRequest;
import com.eservices.audit.application.dto.AuditStatsDto;
import com.eservices.audit.application.dto.AuditVerificationResult;
import com.eservices.audit.application.dto.RecordEventRequest;
import com.eservices.audit.application.service.AuditService;
import com.eservices.common.api.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/audit")
@RequiredArgsConstructor
public class AuditController {

    private final AuditService auditService;

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<Page<AuditEntryDto>>> search(
            @RequestParam(required = false) String domain,
            @RequestParam(required = false) String resourceId,
            @RequestParam(required = false) String actorId,
            @RequestParam(required = false) String actionType,
            @RequestParam(required = false) Instant startDate,
            @RequestParam(required = false) Instant endDate,
            Pageable pageable) {

        AuditSearchRequest request = AuditSearchRequest.builder()
                .domain(domain)
                .resourceId(resourceId)
                .actorId(actorId)
                .actionType(actionType)
                .startDate(startDate)
                .endDate(endDate)
                .build();

        Page<AuditEntryDto> results = auditService.search(request, pageable);
        return ResponseEntity.ok(ApiResponse.ok(results));
    }

    @GetMapping("/entries/{id}")
    public ResponseEntity<ApiResponse<AuditEntryDto>> getEntry(@PathVariable UUID id) {
        AuditEntryDto entry = auditService.getEntry(id);
        return ResponseEntity.ok(ApiResponse.ok(entry));
    }

    @GetMapping("/verify/{resourceId}")
    public ResponseEntity<ApiResponse<AuditVerificationResult>> verify(
            @PathVariable String resourceId) {
        AuditVerificationResult result = auditService.verify(resourceId);
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<AuditStatsDto>> getStats() {
        AuditStatsDto stats = auditService.getStats();
        return ResponseEntity.ok(ApiResponse.ok(stats));
    }

    @PostMapping("/export")
    public ResponseEntity<ApiResponse<List<AuditEntryDto>>> export(
            @RequestBody @Valid AuditExportRequest request) {
        List<AuditEntryDto> entries = auditService.export(request);
        return ResponseEntity.ok(ApiResponse.ok(entries));
    }

    @PostMapping("/record")
    public ResponseEntity<ApiResponse<AuditEntryDto>> recordEvent(
            @RequestBody @Valid RecordEventRequest request) {
        AuditEntryDto entry = auditService.recordEvent(
                request.getEventId(),
                request.getEventType(),
                request.getDomain(),
                request.getResourceId(),
                request.getResourceType(),
                request.getActorId(),
                request.getActorRole(),
                request.getActionType(),
                request.getBeforeSnapshot(),
                request.getAfterSnapshot()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(entry));
    }
}
