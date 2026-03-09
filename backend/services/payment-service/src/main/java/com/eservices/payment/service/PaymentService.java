package com.eservices.payment.service;

import com.eservices.common.outbox.OutboxEvent;
import com.eservices.common.outbox.OutboxEventRepository;
import com.eservices.payment.adapter.InitiateResult;
import com.eservices.payment.adapter.NoqodiAdapter;
import com.eservices.payment.adapter.StatusResult;
import com.eservices.payment.domain.PaymentStatus;
import com.eservices.payment.domain.PaymentTransaction;
import com.eservices.payment.dto.InitiatePaymentRequest;
import com.eservices.payment.dto.PaymentCallbackRequest;
import com.eservices.payment.dto.PaymentTransactionDto;
import com.eservices.payment.mapper.PaymentMapper;
import com.eservices.payment.repository.PaymentTransactionRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {
    private final PaymentTransactionRepository paymentRepo;
    private final OutboxEventRepository outboxRepo;
    private final NoqodiAdapter noqodiAdapter;
    private final PaymentMapper mapper;
    private final ObjectMapper objectMapper;

    @Transactional
    public PaymentTransactionDto initiate(InitiatePaymentRequest request) {
        String refNumber = generateReferenceNumber();

        PaymentTransaction txn = PaymentTransaction.builder()
                .caseId(request.getCaseId())
                .referenceNumber(refNumber)
                .amountFils(request.getAmountFils())
                .currency(request.getCurrency() != null ? request.getCurrency() : "AED")
                .payerName(request.getPayerName())
                .payerEmail(request.getPayerEmail())
                .payerPhone(request.getPayerPhone())
                .description(request.getDescription())
                .build();

        txn = paymentRepo.save(txn);

        InitiateResult result = noqodiAdapter.initiate(txn);
        if (result.isSuccess()) {
            txn.setStatus(PaymentStatus.PENDING);
            txn.setGatewayTransactionId(result.getGatewayTransactionId());
            txn.setGatewayRedirectUrl(result.getRedirectUrl());
        } else {
            txn.fail(result.getErrorMessage());
        }

        txn = paymentRepo.save(txn);
        return mapper.toDto(txn);
    }

    @Transactional
    public PaymentTransactionDto handleCallback(PaymentCallbackRequest callback) {
        PaymentTransaction txn = paymentRepo.findByReferenceNumber(callback.getReferenceNumber())
                .orElseThrow(() -> new EntityNotFoundException("Payment not found: " + callback.getReferenceNumber()));

        txn.setCallbackReceivedAt(java.time.Instant.now());

        if ("SUCCESS".equalsIgnoreCase(callback.getStatus()) || "COMPLETED".equalsIgnoreCase(callback.getStatus())) {
            txn.complete(callback.getGatewayTransactionId(), callback.getPaymentMethod());
            publishPaymentCompletedEvent(txn);
        } else {
            txn.fail(callback.getResponseMessage());
        }

        txn.setGatewayResponse(callback.getResponseMessage());
        txn = paymentRepo.save(txn);
        return mapper.toDto(txn);
    }

    @Transactional(readOnly = true)
    public PaymentTransactionDto getById(UUID id) {
        return mapper.toDto(paymentRepo.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Payment not found: " + id)));
    }

    @Transactional(readOnly = true)
    public PaymentTransactionDto getByReference(String referenceNumber) {
        return mapper.toDto(paymentRepo.findByReferenceNumber(referenceNumber)
                .orElseThrow(() -> new EntityNotFoundException("Payment not found: " + referenceNumber)));
    }

    @Transactional(readOnly = true)
    public Page<PaymentTransactionDto> listByCase(UUID caseId, int page, int size) {
        return paymentRepo.findByCaseId(caseId,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt")))
                .map(mapper::toDto);
    }

    @Transactional(readOnly = true)
    public Page<PaymentTransactionDto> listByStatus(PaymentStatus status, int page, int size) {
        return paymentRepo.findByStatus(status,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt")))
                .map(mapper::toDto);
    }

    @Scheduled(cron = "${payment.reconciliation.cron:0 0 2 * * *}")
    @Transactional
    public void reconcile() {
        List<PaymentTransaction> unreconciled = paymentRepo.findByStatusAndReconciledFalse(PaymentStatus.COMPLETED);
        log.info("Reconciling {} completed payments", unreconciled.size());

        for (PaymentTransaction txn : unreconciled) {
            try {
                StatusResult result = noqodiAdapter.queryStatus(txn.getGatewayTransactionId());
                if ("COMPLETED".equalsIgnoreCase(result.getStatus())) {
                    txn.markReconciled();
                    paymentRepo.save(txn);
                    log.info("Reconciled payment: {}", txn.getReferenceNumber());
                }
            } catch (Exception e) {
                log.error("Reconciliation failed for {}: {}", txn.getReferenceNumber(), e.getMessage());
            }
        }
    }

    private void publishPaymentCompletedEvent(PaymentTransaction txn) {
        try {
            String payload = objectMapper.writeValueAsString(new java.util.HashMap<String, Object>() {{
                put("eventId", UUID.randomUUID().toString());
                put("eventType", "PaymentCompletedEvent");
                put("occurredAt", java.time.Instant.now().toString());
                put("paymentId", txn.getId().toString());
                put("caseId", txn.getCaseId().toString());
                put("amount", txn.getAmountInMajorUnits());
                put("currency", txn.getCurrency());
                put("gatewayTransactionId", txn.getGatewayTransactionId());
            }});

            OutboxEvent outbox = OutboxEvent.builder()
                    .aggregateType("PaymentTransaction")
                    .aggregateId(txn.getId().toString())
                    .eventType("PaymentCompletedEvent")
                    .topic("payment.transaction.completed")
                    .payload(payload)
                    .build();
            outboxRepo.save(outbox);
        } catch (Exception e) {
            log.error("Failed to publish PaymentCompletedEvent: {}", e.getMessage());
        }
    }

    private String generateReferenceNumber() {
        String prefix = "PAY-" + LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd")) + "-";
        String maxRef = paymentRepo.findMaxReferenceNumberByPrefix(prefix);
        int next = 1;
        if (maxRef != null) {
            String seq = maxRef.substring(prefix.length());
            next = Integer.parseInt(seq) + 1;
        }
        return prefix + String.format("%04d", next);
    }
}
