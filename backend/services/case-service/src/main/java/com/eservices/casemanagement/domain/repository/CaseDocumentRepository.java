package com.eservices.casemanagement.domain.repository;

import com.eservices.casemanagement.domain.model.CaseDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CaseDocumentRepository extends JpaRepository<CaseDocument, UUID> {
    List<CaseDocument> findByCaseApplicationId(UUID caseId);
}
