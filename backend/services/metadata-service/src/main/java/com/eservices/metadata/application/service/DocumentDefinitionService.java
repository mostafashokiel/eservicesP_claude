package com.eservices.metadata.application.service;

import com.eservices.metadata.application.dto.CreateDocumentDefinitionRequest;
import com.eservices.metadata.application.dto.DocumentDefinitionDto;
import com.eservices.metadata.application.dto.UpdateDocumentDefinitionRequest;
import com.eservices.metadata.application.mapper.DocumentDefinitionMapper;
import com.eservices.metadata.domain.model.DocumentDefinition;
import com.eservices.metadata.domain.model.ServiceDefinition;
import com.eservices.metadata.domain.repository.DocumentDefinitionRepository;
import com.eservices.metadata.domain.repository.ServiceDefinitionRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class DocumentDefinitionService {

    private final ServiceDefinitionRepository serviceDefinitionRepository;
    private final DocumentDefinitionRepository documentDefinitionRepository;
    private final DocumentDefinitionMapper documentMapper;

    public DocumentDefinitionDto addDocument(UUID serviceId, CreateDocumentDefinitionRequest request) {
        ServiceDefinition service = findServiceOrThrow(serviceId);
        DocumentDefinition doc = documentMapper.toEntity(request);
        doc.setServiceDefinition(service);
        doc = documentDefinitionRepository.save(doc);
        log.info("Added document '{}' to service {}", doc.getDocumentCode(), serviceId);
        return documentMapper.toDto(doc);
    }

    @Transactional(readOnly = true)
    public List<DocumentDefinitionDto> listDocuments(UUID serviceId) {
        assertServiceExists(serviceId);
        return documentMapper.toDtoList(
                documentDefinitionRepository.findByServiceDefinitionId(serviceId));
    }

    public DocumentDefinitionDto updateDocument(UUID serviceId, UUID docId, UpdateDocumentDefinitionRequest request) {
        assertServiceExists(serviceId);
        DocumentDefinition doc = documentDefinitionRepository.findById(docId)
                .orElseThrow(() -> new EntityNotFoundException("DocumentDefinition not found: " + docId));
        documentMapper.updateEntity(request, doc);
        doc = documentDefinitionRepository.save(doc);
        log.info("Updated document {} in service {}", docId, serviceId);
        return documentMapper.toDto(doc);
    }

    public void removeDocument(UUID serviceId, UUID docId) {
        assertServiceExists(serviceId);
        if (!documentDefinitionRepository.existsById(docId)) {
            throw new EntityNotFoundException("DocumentDefinition not found: " + docId);
        }
        documentDefinitionRepository.deleteById(docId);
        log.info("Removed document {} from service {}", docId, serviceId);
    }

    private ServiceDefinition findServiceOrThrow(UUID serviceId) {
        return serviceDefinitionRepository.findById(serviceId)
                .orElseThrow(() -> new EntityNotFoundException("ServiceDefinition not found: " + serviceId));
    }

    private void assertServiceExists(UUID serviceId) {
        if (!serviceDefinitionRepository.existsById(serviceId)) {
            throw new EntityNotFoundException("ServiceDefinition not found: " + serviceId);
        }
    }
}
