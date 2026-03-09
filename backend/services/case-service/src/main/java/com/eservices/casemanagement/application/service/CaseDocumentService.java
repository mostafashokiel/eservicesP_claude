package com.eservices.casemanagement.application.service;

import com.eservices.casemanagement.application.dto.CaseDocumentDto;
import com.eservices.casemanagement.application.dto.CreateDocumentRequest;
import com.eservices.casemanagement.application.mapper.CaseMapper;
import com.eservices.casemanagement.domain.model.CaseApplication;
import com.eservices.casemanagement.domain.model.CaseDocument;
import com.eservices.casemanagement.domain.repository.CaseApplicationRepository;
import com.eservices.casemanagement.domain.repository.CaseDocumentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CaseDocumentService {

    private final CaseApplicationRepository caseRepository;
    private final CaseDocumentRepository documentRepository;
    private final CaseMapper caseMapper;

    @Transactional
    public CaseDocumentDto addDocument(UUID caseId, CreateDocumentRequest request) {
        CaseApplication caseApp = caseRepository.findById(caseId)
                .orElseThrow(() -> new IllegalArgumentException("Case not found: " + caseId));

        CaseDocument doc = CaseDocument.builder()
                .caseApplication(caseApp)
                .documentName(request.getDocumentName())
                .documentType(request.getDocumentType())
                .fileReference(request.getFileReference())
                .fileSize(request.getFileSize())
                .mimeType(request.getMimeType())
                .uploadedBy(request.getUploadedBy())
                .build();

        doc = documentRepository.save(doc);
        return caseMapper.toDocumentDto(doc);
    }

    @Transactional(readOnly = true)
    public List<CaseDocumentDto> listDocuments(UUID caseId) {
        return documentRepository.findByCaseApplicationId(caseId).stream()
                .map(caseMapper::toDocumentDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteDocument(UUID caseId, UUID documentId) {
        CaseDocument doc = documentRepository.findById(documentId)
                .orElseThrow(() -> new IllegalArgumentException("Document not found: " + documentId));
        if (!doc.getCaseApplication().getId().equals(caseId)) {
            throw new IllegalArgumentException("Document does not belong to case");
        }
        documentRepository.delete(doc);
    }
}
