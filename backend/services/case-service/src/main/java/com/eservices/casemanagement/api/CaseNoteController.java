package com.eservices.casemanagement.api;

import com.eservices.casemanagement.application.dto.CaseNoteDto;
import com.eservices.casemanagement.application.dto.CreateNoteRequest;
import com.eservices.casemanagement.application.service.CaseNoteService;
import com.eservices.common.api.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/cases/{caseId}/notes")
@RequiredArgsConstructor
public class CaseNoteController {

    private final CaseNoteService noteService;

    @PostMapping
    public ResponseEntity<ApiResponse<CaseNoteDto>> addNote(
            @PathVariable UUID caseId,
            @Valid @RequestBody CreateNoteRequest request) {
        CaseNoteDto dto = noteService.addNote(caseId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(dto));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<CaseNoteDto>>> listNotes(@PathVariable UUID caseId) {
        List<CaseNoteDto> notes = noteService.listNotes(caseId);
        return ResponseEntity.ok(ApiResponse.ok(notes));
    }

    @GetMapping("/external")
    public ResponseEntity<ApiResponse<List<CaseNoteDto>>> listExternalNotes(@PathVariable UUID caseId) {
        List<CaseNoteDto> notes = noteService.listExternalNotes(caseId);
        return ResponseEntity.ok(ApiResponse.ok(notes));
    }
}
