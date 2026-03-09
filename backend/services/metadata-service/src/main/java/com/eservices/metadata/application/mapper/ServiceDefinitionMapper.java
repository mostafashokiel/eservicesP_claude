package com.eservices.metadata.application.mapper;

import com.eservices.metadata.application.dto.*;
import com.eservices.metadata.domain.model.DocumentDefinition;
import com.eservices.metadata.domain.model.FeeDefinition;
import com.eservices.metadata.domain.model.FieldDefinition;
import com.eservices.metadata.domain.model.ServiceDefinition;
import org.mapstruct.*;

import java.util.List;

@Mapper(componentModel = "spring",
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE,
        builder = @Builder(disableBuilder = true))
public interface ServiceDefinitionMapper {

    ServiceDefinitionDto toDto(ServiceDefinition entity);

    FieldDefinitionDto toFieldDto(FieldDefinition entity);

    DocumentDefinitionDto toDocumentDto(DocumentDefinition entity);

    FeeDefinitionDto toFeeDto(FeeDefinition entity);

    List<FieldDefinitionDto> toFieldDtoList(List<FieldDefinition> entities);

    List<DocumentDefinitionDto> toDocumentDtoList(List<DocumentDefinition> entities);

    List<FeeDefinitionDto> toFeeDtoList(List<FeeDefinition> entities);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "versionNumber", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "fields", ignore = true)
    @Mapping(target = "documents", ignore = true)
    @Mapping(target = "fees", ignore = true)
    ServiceDefinition toEntity(CreateServiceDefinitionRequest request);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "serviceCode", ignore = true)
    @Mapping(target = "versionNumber", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "fields", ignore = true)
    @Mapping(target = "documents", ignore = true)
    @Mapping(target = "fees", ignore = true)
    void updateEntity(UpdateServiceDefinitionRequest request, @MappingTarget ServiceDefinition entity);
}
