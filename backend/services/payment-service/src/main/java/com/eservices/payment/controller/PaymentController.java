package com.eservices.payment.controller;

import com.eservices.payment.domain.PaymentStatus;
import com.eservices.payment.dto.InitiatePaymentRequest;
import com.eservices.payment.dto.PaymentCallbackRequest;
import com.eservices.payment.dto.PaymentTransactionDto;
import com.eservices.payment.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/payments")
@RequiredArgsConstructor
public class PaymentController {
    private final PaymentService service;

    @PostMapping("/initiate")
    public ResponseEntity<Map<String, Object>> initiate(@Valid @RequestBody InitiatePaymentRequest request) {
        PaymentTransactionDto dto = service.initiate(request);
        return ResponseEntity.ok(Map.of("success", true, "data", dto));
    }

    @PostMapping("/callback")
    public ResponseEntity<Map<String, Object>> callback(@RequestBody PaymentCallbackRequest request) {
        PaymentTransactionDto dto = service.handleCallback(request);
        return ResponseEntity.ok(Map.of("success", true, "data", dto));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(Map.of("success", true, "data", service.getById(id)));
    }

    @GetMapping("/by-reference/{referenceNumber}")
    public ResponseEntity<Map<String, Object>> getByReference(@PathVariable String referenceNumber) {
        return ResponseEntity.ok(Map.of("success", true, "data", service.getByReference(referenceNumber)));
    }

    @GetMapping("/by-case/{caseId}")
    public ResponseEntity<Map<String, Object>> listByCase(
            @PathVariable UUID caseId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<PaymentTransactionDto> result = service.listByCase(caseId, page, size);
        return ResponseEntity.ok(Map.of("success", true, "data", result));
    }

    @GetMapping("/by-status")
    public ResponseEntity<Map<String, Object>> listByStatus(
            @RequestParam PaymentStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<PaymentTransactionDto> result = service.listByStatus(status, page, size);
        return ResponseEntity.ok(Map.of("success", true, "data", result));
    }

    @PostMapping("/reconcile")
    public ResponseEntity<Map<String, Object>> triggerReconciliation() {
        service.reconcile();
        return ResponseEntity.ok(Map.of("success", true, "data", "Reconciliation triggered"));
    }
}
