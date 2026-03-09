package com.eservices.casemanagement.domain.repository;

import com.eservices.casemanagement.domain.model.CaseNote;
import com.eservices.casemanagement.domain.model.NoteVisibility;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CaseNoteRepository extends JpaRepository<CaseNote, UUID> {
    List<CaseNote> findByCaseApplicationIdOrderByCreatedAtDesc(UUID caseId);
    List<CaseNote> findByCaseApplicationIdAndVisibilityOrderByCreatedAtDesc(UUID caseId, NoteVisibility visibility);
}
