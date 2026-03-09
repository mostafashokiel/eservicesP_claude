package com.eservices.metadata.interfaces.rest;

import com.eservices.common.api.ApiResponse;
import com.eservices.metadata.application.dto.CreateDocumentDefinitionRequest;
import com.eservices.metadata.application.dto.DocumentDefinitionDto;
import com.eservices.metadata.application.dto.UpdateDocumentDefinitionRequest;
import com.eservices.metadata.application.service.DocumentDefinitionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/metadata/services/{serviceId}/documents")
@RequiredArgsConstructor
public class DocumentDefinitionController {

    private final DocumentDefinitionService documentDefinitionService;

    @PostMapping
    public ResponseEntity<ApiResponse<DocumentDefinitionDto>> addDocument(
            @PathVariable UUID serviceId,
            @Valid @RequestBody CreateDocumentDefinitionRequest request) {
        DocumentDefinitionDto dto = documentDefinitionService.addDocument(serviceId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(dto));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<DocumentDefinitionDto>>> listDocuments(
            @PathVariable UUID serviceId) {
        List<DocumentDefinitionDto> list = documentDefinitionService.listDocuments(serviceId);
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @PutMapping("/{docId}")
    public ResponseEntity<ApiResponse<DocumentDefinitionDto>> updateDocument(
            @PathVariable UUID serviceId,
            @PathVariable UUID docId,
            @Valid @RequestBody UpdateDocumentDefinitionRequest request) {
        DocumentDefinitionDto dto = documentDefinitionService.updateDocument(serviceId, docId, request);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @DeleteMapping("/{docId}")
    public ResponseEntity<ApiResponse<Void>> removeDocument(
            @PathVariable UUID serviceId,
            @PathVariable UUID docId) {
        documentDefinitionService.removeDocument(serviceId, docId);
        return ResponseEntity.ok(ApiResponse.<Void>ok(null));
    }
}
