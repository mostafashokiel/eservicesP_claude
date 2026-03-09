package com.eservices.metadata.application.service;

import com.eservices.metadata.application.dto.CreateFeeDefinitionRequest;
import com.eservices.metadata.application.dto.FeeDefinitionDto;
import com.eservices.metadata.application.dto.UpdateFeeDefinitionRequest;
import com.eservices.metadata.application.mapper.FeeDefinitionMapper;
import com.eservices.metadata.domain.model.FeeDefinition;
import com.eservices.metadata.domain.model.ServiceDefinition;
import com.eservices.metadata.domain.repository.FeeDefinitionRepository;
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
public class FeeDefinitionService {

    private final ServiceDefinitionRepository serviceDefinitionRepository;
    private final FeeDefinitionRepository feeDefinitionRepository;
    private final FeeDefinitionMapper feeMapper;

    public FeeDefinitionDto addFee(UUID serviceId, CreateFeeDefinitionRequest request) {
        ServiceDefinition service = findServiceOrThrow(serviceId);
        FeeDefinition fee = feeMapper.toEntity(request);
        fee.setServiceDefinition(service);
        fee = feeDefinitionRepository.save(fee);
        log.info("Added fee '{}' to service {}", fee.getFeeCode(), serviceId);
        return feeMapper.toDto(fee);
    }

    @Transactional(readOnly = true)
    public List<FeeDefinitionDto> listFees(UUID serviceId) {
        assertServiceExists(serviceId);
        return feeMapper.toDtoList(
                feeDefinitionRepository.findByServiceDefinitionId(serviceId));
    }

    public FeeDefinitionDto updateFee(UUID serviceId, UUID feeId, UpdateFeeDefinitionRequest request) {
        assertServiceExists(serviceId);
        FeeDefinition fee = feeDefinitionRepository.findById(feeId)
                .orElseThrow(() -> new EntityNotFoundException("FeeDefinition not found: " + feeId));
        feeMapper.updateEntity(request, fee);
        fee = feeDefinitionRepository.save(fee);
        log.info("Updated fee {} in service {}", feeId, serviceId);
        return feeMapper.toDto(fee);
    }

    public void removeFee(UUID serviceId, UUID feeId) {
        assertServiceExists(serviceId);
        if (!feeDefinitionRepository.existsById(feeId)) {
            throw new EntityNotFoundException("FeeDefinition not found: " + feeId);
        }
        feeDefinitionRepository.deleteById(feeId);
        log.info("Removed fee {} from service {}", feeId, serviceId);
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
