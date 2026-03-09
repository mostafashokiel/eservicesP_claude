package com.eservices.casemanagement.api;

import com.eservices.casemanagement.application.dto.CaseDocumentDto;
import com.eservices.casemanagement.application.dto.CreateDocumentRequest;
import com.eservices.casemanagement.application.service.CaseDocumentService;
import com.eservices.common.api.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/cases/{caseId}/documents")
@RequiredArgsConstructor
public class CaseDocumentController {

    private final CaseDocumentService documentService;

    @PostMapping
    public ResponseEntity<ApiResponse<CaseDocumentDto>> addDocument(
            @PathVariable UUID caseId,
            @Valid @RequestBody CreateDocumentRequest request) {
        CaseDocumentDto dto = documentService.addDocument(caseId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(dto));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<CaseDocumentDto>>> listDocuments(@PathVariable UUID caseId) {
        List<CaseDocumentDto> docs = documentService.listDocuments(caseId);
        return ResponseEntity.ok(ApiResponse.ok(docs));
    }

    @DeleteMapping("/{documentId}")
    public ResponseEntity<Void> deleteDocument(
            @PathVariable UUID caseId,
            @PathVariable UUID documentId) {
        documentService.deleteDocument(caseId, documentId);
        return ResponseEntity.noContent().build();
    }
}
