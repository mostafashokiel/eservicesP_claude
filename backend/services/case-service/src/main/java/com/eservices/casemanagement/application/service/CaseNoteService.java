package com.eservices.casemanagement.application.service;

import com.eservices.casemanagement.application.dto.CaseNoteDto;
import com.eservices.casemanagement.application.dto.CreateNoteRequest;
import com.eservices.casemanagement.application.mapper.CaseMapper;
import com.eservices.casemanagement.domain.model.CaseApplication;
import com.eservices.casemanagement.domain.model.CaseNote;
import com.eservices.casemanagement.domain.model.NoteVisibility;
import com.eservices.casemanagement.domain.repository.CaseApplicationRepository;
import com.eservices.casemanagement.domain.repository.CaseNoteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CaseNoteService {

    private final CaseApplicationRepository caseRepository;
    private final CaseNoteRepository noteRepository;
    private final CaseMapper caseMapper;

    @Transactional
    public CaseNoteDto addNote(UUID caseId, CreateNoteRequest request) {
        CaseApplication caseApp = caseRepository.findById(caseId)
                .orElseThrow(() -> new IllegalArgumentException("Case not found: " + caseId));

        CaseNote note = CaseNote.builder()
                .caseApplication(caseApp)
                .content(request.getContent())
                .visibility(request.getVisibility() != null ?
                        NoteVisibility.valueOf(request.getVisibility()) : NoteVisibility.INTERNAL)
                .authorId(request.getAuthorId())
                .authorName(request.getAuthorName())
                .build();

        note = noteRepository.save(note);
        return caseMapper.toNoteDto(note);
    }

    @Transactional(readOnly = true)
    public List<CaseNoteDto> listNotes(UUID caseId) {
        return noteRepository.findByCaseApplicationIdOrderByCreatedAtDesc(caseId).stream()
                .map(caseMapper::toNoteDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<CaseNoteDto> listExternalNotes(UUID caseId) {
        return noteRepository.findByCaseApplicationIdAndVisibilityOrderByCreatedAtDesc(caseId, NoteVisibility.EXTERNAL).stream()
                .map(caseMapper::toNoteDto)
                .collect(Collectors.toList());
    }
}
