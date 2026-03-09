package com.eservices.metadata.interfaces.rest;

import com.eservices.common.api.ApiResponse;
import com.eservices.metadata.application.dto.*;
import com.eservices.metadata.application.service.FeeApprovalService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/metadata")
@RequiredArgsConstructor
public class FeeApprovalController {

    private final FeeApprovalService feeApprovalService;

    @PostMapping("/services/{serviceId}/fee-changes")
    public ResponseEntity<ApiResponse<FeeChangeRequestDto>> createChangeRequest(
            @PathVariable UUID serviceId,
            @Valid @RequestBody CreateFeeChangeRequest request) {
        FeeChangeRequestDto dto = feeApprovalService.createChangeRequest(serviceId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(dto));
    }

    @GetMapping("/services/{serviceId}/fee-changes")
    public ResponseEntity<ApiResponse<List<FeeChangeRequestDto>>> listByService(
            @PathVariable UUID serviceId) {
        List<FeeChangeRequestDto> list = feeApprovalService.listByService(serviceId);
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @GetMapping("/fee-changes/pending")
    public ResponseEntity<ApiResponse<List<FeeChangeRequestDto>>> listPending() {
        List<FeeChangeRequestDto> list = feeApprovalService.listPending();
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @PutMapping("/fee-changes/{requestId}/review")
    public ResponseEntity<ApiResponse<FeeChangeRequestDto>> review(
            @PathVariable UUID requestId,
            @Valid @RequestBody ReviewFeeChangeRequest request) {
        FeeChangeRequestDto dto = feeApprovalService.review(requestId, request);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }
}
