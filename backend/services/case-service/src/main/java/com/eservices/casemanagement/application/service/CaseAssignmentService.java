package com.eservices.casemanagement.application.service;

import com.eservices.casemanagement.application.dto.CaseAssignmentDto;
import com.eservices.casemanagement.application.dto.CreateAssignmentRequest;
import com.eservices.casemanagement.application.mapper.CaseMapper;
import com.eservices.casemanagement.domain.model.CaseApplication;
import com.eservices.casemanagement.domain.model.CaseAssignment;
import com.eservices.casemanagement.domain.model.CaseStatus;
import com.eservices.casemanagement.domain.repository.CaseApplicationRepository;
import com.eservices.casemanagement.domain.repository.CaseAssignmentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class CaseAssignmentService {

    private final CaseApplicationRepository caseRepository;
    private final CaseAssignmentRepository assignmentRepository;
    private final CaseMapper caseMapper;

    @Transactional
    public CaseAssignmentDto assignOfficer(UUID caseId, CreateAssignmentRequest request) {
        CaseApplication caseApp = caseRepository.findById(caseId)
                .orElseThrow(() -> new IllegalArgumentException("Case not found: " + caseId));

        CaseAssignment assignment = CaseAssignment.builder()
                .caseApplication(caseApp)
                .officerId(request.getOfficerId())
                .officerName(request.getOfficerName())
                .assignedAt(Instant.now())
                .active(true)
                .build();

        assignment = assignmentRepository.save(assignment);

        // Auto-transition to UNDER_REVIEW if SUBMITTED
        if (caseApp.getStatus() == CaseStatus.SUBMITTED) {
            caseApp.transitionTo(CaseStatus.UNDER_REVIEW, request.getOfficerId(),
                    request.getOfficerName(), "Assigned to officer for review");
            caseRepository.save(caseApp);
        }

        log.info("Assigned officer {} to case {}", request.getOfficerId(), caseId);
        return caseMapper.toAssignmentDto(assignment);
    }

    @Transactional
    public void unassignOfficer(UUID caseId, UUID assignmentId) {
        CaseAssignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new IllegalArgumentException("Assignment not found: " + assignmentId));
        if (!assignment.getCaseApplication().getId().equals(caseId)) {
            throw new IllegalArgumentException("Assignment does not belong to case");
        }
        assignment.unassign();
        assignmentRepository.save(assignment);
        log.info("Unassigned officer from case {}", caseId);
    }

    @Transactional(readOnly = true)
    public List<CaseAssignmentDto> listActiveAssignments(UUID caseId) {
        return assignmentRepository.findByCaseApplicationIdAndActiveTrue(caseId).stream()
                .map(caseMapper::toAssignmentDto)
                .collect(Collectors.toList());
    }
}
