package com.eservices.metadata.application.service;

import com.eservices.metadata.application.dto.*;
import com.eservices.metadata.domain.model.ServiceAddonLink;
import com.eservices.metadata.domain.model.ServiceDefinition;
import com.eservices.metadata.domain.repository.ServiceAddonLinkRepository;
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
public class ServiceAddonService {

    private final ServiceDefinitionRepository serviceRepository;
    private final ServiceAddonLinkRepository addonLinkRepository;

    public ServiceAddonLinkDto addAddon(UUID parentServiceId, CreateServiceAddonLinkRequest request) {
        ServiceDefinition parent = findServiceOrThrow(parentServiceId);
        ServiceDefinition addon = findServiceOrThrow(request.getAddonServiceId());

        if (parentServiceId.equals(request.getAddonServiceId())) {
            throw new IllegalArgumentException("A service cannot be linked to itself");
        }
        if (addonLinkRepository.existsByParentServiceIdAndAddonServiceId(parentServiceId, request.getAddonServiceId())) {
            throw new IllegalStateException("Add-on link already exists");
        }

        ServiceAddonLink link = ServiceAddonLink.builder()
                .parentService(parent)
                .addonService(addon)
                .linkType(request.getLinkType())
                .displayOrder(request.getDisplayOrder())
                .mandatory(request.isMandatory())
                .build();
        link = addonLinkRepository.save(link);
        log.info("Linked add-on service {} to parent {}", addon.getId(), parentServiceId);
        return toDto(link);
    }

    @Transactional(readOnly = true)
    public List<ServiceAddonLinkDto> listAddons(UUID parentServiceId) {
        assertServiceExists(parentServiceId);
        return addonLinkRepository.findByParentServiceIdOrderByDisplayOrderAsc(parentServiceId)
                .stream().map(this::toDto).toList();
    }

    public void removeAddon(UUID parentServiceId, UUID linkId) {
        assertServiceExists(parentServiceId);
        if (!addonLinkRepository.existsById(linkId)) {
            throw new EntityNotFoundException("ServiceAddonLink not found: " + linkId);
        }
        addonLinkRepository.deleteById(linkId);
        log.info("Removed add-on link {} from service {}", linkId, parentServiceId);
    }

    private ServiceAddonLinkDto toDto(ServiceAddonLink link) {
        ServiceDefinition addon = link.getAddonService();
        return new ServiceAddonLinkDto(
                link.getId(),
                link.getParentService().getId(),
                addon.getId(),
                addon.getNameEn(),
                addon.getNameAr(),
                addon.getServiceCode(),
                link.getLinkType(),
                link.getDisplayOrder(),
                link.isMandatory(),
                link.getCreatedAt()
        );
    }

    private ServiceDefinition findServiceOrThrow(UUID serviceId) {
        return serviceRepository.findById(serviceId)
                .orElseThrow(() -> new EntityNotFoundException("ServiceDefinition not found: " + serviceId));
    }

    private void assertServiceExists(UUID serviceId) {
        if (!serviceRepository.existsById(serviceId)) {
            throw new EntityNotFoundException("ServiceDefinition not found: " + serviceId);
        }
    }
}
