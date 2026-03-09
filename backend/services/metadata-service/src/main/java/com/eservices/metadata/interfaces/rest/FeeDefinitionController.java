package com.eservices.metadata.interfaces.rest;

import com.eservices.common.api.ApiResponse;
import com.eservices.metadata.application.dto.CreateFeeDefinitionRequest;
import com.eservices.metadata.application.dto.FeeDefinitionDto;
import com.eservices.metadata.application.dto.UpdateFeeDefinitionRequest;
import com.eservices.metadata.application.service.FeeDefinitionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/metadata/services/{serviceId}/fees")
@RequiredArgsConstructor
public class FeeDefinitionController {

    private final FeeDefinitionService feeDefinitionService;

    @PostMapping
    public ResponseEntity<ApiResponse<FeeDefinitionDto>> addFee(
            @PathVariable UUID serviceId,
            @Valid @RequestBody CreateFeeDefinitionRequest request) {
        FeeDefinitionDto dto = feeDefinitionService.addFee(serviceId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(dto));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<FeeDefinitionDto>>> listFees(
            @PathVariable UUID serviceId) {
        List<FeeDefinitionDto> list = feeDefinitionService.listFees(serviceId);
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @PutMapping("/{feeId}")
    public ResponseEntity<ApiResponse<FeeDefinitionDto>> updateFee(
            @PathVariable UUID serviceId,
            @PathVariable UUID feeId,
            @Valid @RequestBody UpdateFeeDefinitionRequest request) {
        FeeDefinitionDto dto = feeDefinitionService.updateFee(serviceId, feeId, request);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @DeleteMapping("/{feeId}")
    public ResponseEntity<ApiResponse<Void>> removeFee(
            @PathVariable UUID serviceId,
            @PathVariable UUID feeId) {
        feeDefinitionService.removeFee(serviceId, feeId);
        return ResponseEntity.ok(ApiResponse.<Void>ok(null));
    }
}
