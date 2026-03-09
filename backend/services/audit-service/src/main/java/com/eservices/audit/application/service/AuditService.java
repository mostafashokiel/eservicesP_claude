package com.eservices.audit.application.service;

import com.eservices.audit.application.dto.AuditEntryDto;
import com.eservices.audit.application.dto.AuditExportRequest;
import com.eservices.audit.application.dto.AuditSearchRequest;
import com.eservices.audit.application.dto.AuditStatsDto;
import com.eservices.audit.application.dto.AuditVerificationResult;
import com.eservices.audit.application.mapper.AuditMapper;
import com.eservices.audit.domain.model.AuditEntry;
import com.eservices.audit.domain.repository.AuditEntryRepository;
import com.eservices.audit.domain.specification.AuditEntrySpecification;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuditService {

    private final AuditEntryRepository auditEntryRepository;
    private final HashChainService hashChainService;
    private final AuditMapper auditMapper;

    @Transactional
    public AuditEntryDto recordEvent(String eventId, String eventType, String domain,
                                     String resourceId, String resourceType,
                                     String actorId, String actorRole,
                                     String actionType, String beforeSnapshot,
                                     String afterSnapshot) {
        // Get the last entry hash for the resource, or use genesis hash if first entry
        String previousHash;
        if (resourceId != null && !resourceId.isBlank()) {
            previousHash = auditEntryRepository.findLatestByResourceId(resourceId)
                    .map(AuditEntry::getEntryHash)
                    .orElse(hashChainService.getGenesisHash());
        } else {
            previousHash = hashChainService.getGenesisHash();
        }

        // Compute new entry hash
        Instant occurredAt = Instant.now();
        String entryHash = hashChainService.computeEntryHash(
                previousHash, eventId, resourceId, actorId, actionType, occurredAt
        );

        // Build and save the audit entry
        AuditEntry entry = AuditEntry.builder()
                .eventId(eventId)
                .eventType(eventType)
                .domain(domain)
                .resourceId(resourceId)
                .resourceType(resourceType)
                .actorId(actorId)
                .actorRole(actorRole)
                .actionType(actionType)
                .beforeSnapshot(beforeSnapshot)
                .afterSnapshot(afterSnapshot)
                .previousHash(previousHash)
                .entryHash(entryHash)
                .occurredAt(occurredAt)
                .indexedAt(Instant.now())
                .build();

        AuditEntry savedEntry = auditEntryRepository.save(entry);
        log.info("Recorded audit entry: id={}, eventId={}, domain={}, actionType={}",
                savedEntry.getId(), eventId, domain, actionType);

        return auditMapper.toDto(savedEntry);
    }

    @Transactional(readOnly = true)
    public AuditEntryDto getEntry(UUID id) {
        AuditEntry entry = auditEntryRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("AuditEntry not found: " + id));
        return auditMapper.toDto(entry);
    }

    @Transactional(readOnly = true)
    public Page<AuditEntryDto> search(AuditSearchRequest request, Pageable pageable) {
        return auditEntryRepository
                .findAll(AuditEntrySpecification.fromSearchRequest(request), pageable)
                .map(auditMapper::toDto);
    }

    @Transactional(readOnly = true)
    public AuditVerificationResult verify(String resourceId) {
        List<AuditEntry> entries = auditEntryRepository
                .findByResourceIdOrderByOccurredAtAsc(resourceId);
        return hashChainService.verifyChain(entries);
    }

    @Transactional(readOnly = true)
    public AuditStatsDto getStats() {
        Map<String, Long> byDomain = new HashMap<>();
        List<String> domains = auditEntryRepository.findDistinctDomains();
        for (String domain : domains) {
            byDomain.put(domain, auditEntryRepository.countByDomain(domain));
        }

        Map<String, Long> byAction = new HashMap<>();
        List<String> actionTypes = auditEntryRepository.findDistinctActionTypes();
        for (String actionType : actionTypes) {
            byAction.put(actionType, auditEntryRepository.countByActionType(actionType));
        }

        long totalEntries = auditEntryRepository.count();

        return AuditStatsDto.builder()
                .byDomain(byDomain)
                .byAction(byAction)
                .totalEntries(totalEntries)
                .build();
    }

    @Transactional(readOnly = true)
    public List<AuditEntryDto> export(AuditExportRequest request) {
        AuditSearchRequest searchRequest = AuditSearchRequest.builder()
                .domain(request.getDomain())
                .resourceId(request.getResourceId())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .build();

        List<AuditEntry> entries = auditEntryRepository
                .findAll(AuditEntrySpecification.fromSearchRequest(searchRequest));

        return auditMapper.toDtoList(entries);
    }
}
