package com.eservices.metadata.application.service;

import com.eservices.metadata.application.dto.*;
import com.eservices.metadata.domain.model.*;
import com.eservices.metadata.domain.repository.*;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class FeeApprovalService {

    private final FeeChangeRequestRepository changeRequestRepository;
    private final FeeDefinitionRepository feeRepository;
    private final ServiceDefinitionRepository serviceRepository;

    public FeeChangeRequestDto createChangeRequest(UUID serviceId, CreateFeeChangeRequest request) {
        ServiceDefinition service = serviceRepository.findById(serviceId)
                .orElseThrow(() -> new EntityNotFoundException("ServiceDefinition not found: " + serviceId));

        FeeDefinition fee = feeRepository.findById(request.getFeeDefinitionId())
                .orElseThrow(() -> new EntityNotFoundException("FeeDefinition not found: " + request.getFeeDefinitionId()));

        FeeChangeRequest changeReq = FeeChangeRequest.builder()
                .feeDefinition(fee)
                .serviceDefinition(service)
                .currentAmount(fee.getAmount())
                .proposedAmount(request.getProposedAmount())
                .justification(request.getJustification())
                .requestedBy("admin")
                .build();

        changeReq = changeRequestRepository.save(changeReq);
        log.info("Created fee change request {} for fee {} ({}->{})",
                changeReq.getId(), fee.getFeeCode(), fee.getAmount(), request.getProposedAmount());
        return toDto(changeReq);
    }

    @Transactional(readOnly = true)
    public List<FeeChangeRequestDto> listByService(UUID serviceId) {
        return changeRequestRepository.findByServiceDefinitionIdOrderByCreatedAtDesc(serviceId)
                .stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<FeeChangeRequestDto> listPending() {
        return changeRequestRepository.findByStatusOrderByCreatedAtDesc(ApprovalStatus.PENDING)
                .stream().map(this::toDto).toList();
    }

    public FeeChangeRequestDto review(UUID requestId, ReviewFeeChangeRequest reviewReq) {
        FeeChangeRequest changeReq = changeRequestRepository.findById(requestId)
                .orElseThrow(() -> new EntityNotFoundException("FeeChangeRequest not found: " + requestId));

        if (changeReq.getStatus() != ApprovalStatus.PENDING) {
            throw new IllegalStateException("Can only review PENDING requests, current: " + changeReq.getStatus());
        }

        String reviewer = reviewReq.getReviewedBy() != null ? reviewReq.getReviewedBy() : "approver";

        if (Boolean.TRUE.equals(reviewReq.getApproved())) {
            changeReq.approve(reviewer, reviewReq.getReviewComment());
            // Apply the fee change
            FeeDefinition fee = changeReq.getFeeDefinition();
            fee.setAmount(changeReq.getProposedAmount());
            feeRepository.save(fee);
            log.info("Approved and applied fee change for fee {}: {} -> {}",
                    fee.getFeeCode(), changeReq.getCurrentAmount(), changeReq.getProposedAmount());
        } else {
            changeReq.reject(reviewer, reviewReq.getReviewComment());
            log.info("Rejected fee change request {}", requestId);
        }

        changeReq = changeRequestRepository.save(changeReq);
        return toDto(changeReq);
    }

    private FeeChangeRequestDto toDto(FeeChangeRequest req) {
        FeeDefinition fee = req.getFeeDefinition();
        return new FeeChangeRequestDto(
                req.getId(),
                fee.getId(),
                req.getServiceDefinition().getId(),
                fee.getNameEn(),
                fee.getFeeCode(),
                req.getRequestedBy(),
                req.getCurrentAmount(),
                req.getProposedAmount(),
                req.getJustification(),
                req.getStatus(),
                req.getReviewedBy(),
                req.getReviewComment(),
                req.getReviewedAt(),
                req.getCreatedAt()
        );
    }
}
