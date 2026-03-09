package com.eservices.audit.application.service;

import com.eservices.audit.application.dto.AuditVerificationResult;
import com.eservices.audit.domain.model.AuditEntry;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.List;

@Service
public class HashChainService {

    private static final String GENESIS_SEED = "GENESIS";

    public String getGenesisHash() {
        return sha256(GENESIS_SEED);
    }

    public String computeEntryHash(String previousHash, String eventId, String resourceId,
                                   String actorId, String actionType, Instant occurredAt) {
        String data = previousHash
                + eventId
                + coalesce(resourceId)
                + coalesce(actorId)
                + actionType
                + occurredAt.toString();
        return sha256(data);
    }

    public AuditVerificationResult verifyChain(List<AuditEntry> entries) {
        if (entries == null || entries.isEmpty()) {
            return AuditVerificationResult.builder()
                    .valid(true)
                    .totalEntries(0)
                    .verifiedEntries(0)
                    .message("No entries to verify")
                    .build();
        }

        int verified = 0;
        String expectedPreviousHash = getGenesisHash();

        for (AuditEntry entry : entries) {
            // Verify the previous hash matches
            if (!entry.getPreviousHash().equals(expectedPreviousHash)) {
                return AuditVerificationResult.builder()
                        .valid(false)
                        .totalEntries(entries.size())
                        .verifiedEntries(verified)
                        .brokenAtEntryId(entry.getId().toString())
                        .message("Previous hash mismatch at entry " + entry.getId()
                                + ". Expected: " + expectedPreviousHash
                                + ", Found: " + entry.getPreviousHash())
                        .build();
            }

            // Recompute the entry hash and verify
            String recomputedHash = computeEntryHash(
                    entry.getPreviousHash(),
                    entry.getEventId(),
                    entry.getResourceId(),
                    entry.getActorId(),
                    entry.getActionType(),
                    entry.getOccurredAt()
            );

            if (!entry.getEntryHash().equals(recomputedHash)) {
                return AuditVerificationResult.builder()
                        .valid(false)
                        .totalEntries(entries.size())
                        .verifiedEntries(verified)
                        .brokenAtEntryId(entry.getId().toString())
                        .message("Entry hash mismatch at entry " + entry.getId()
                                + ". Expected: " + recomputedHash
                                + ", Found: " + entry.getEntryHash())
                        .build();
            }

            expectedPreviousHash = entry.getEntryHash();
            verified++;
        }

        return AuditVerificationResult.builder()
                .valid(true)
                .totalEntries(entries.size())
                .verifiedEntries(verified)
                .message("All " + verified + " entries verified successfully")
                .build();
    }

    private String sha256(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) {
                    hexString.append('0');
                }
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 algorithm not available", e);
        }
    }

    private String coalesce(String val) {
        return val != null ? val : "";
    }
}
