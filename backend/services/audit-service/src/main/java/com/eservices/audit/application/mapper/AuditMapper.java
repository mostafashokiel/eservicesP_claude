package com.eservices.audit.application.mapper;

import com.eservices.audit.application.dto.AuditEntryDto;
import com.eservices.audit.domain.model.AuditEntry;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

import java.util.List;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface AuditMapper {

    AuditEntryDto toDto(AuditEntry entity);

    List<AuditEntryDto> toDtoList(List<AuditEntry> entities);

    AuditEntry toEntity(AuditEntryDto dto);
}
