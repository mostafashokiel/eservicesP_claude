package com.eservices.metadata.application.mapper;

import com.eservices.metadata.application.dto.CreateFieldDefinitionRequest;
import com.eservices.metadata.application.dto.FieldDefinitionDto;
import com.eservices.metadata.application.dto.UpdateFieldDefinitionRequest;
import com.eservices.metadata.domain.model.FieldDefinition;
import org.mapstruct.*;

import java.util.List;

@Mapper(componentModel = "spring",
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE,
        builder = @Builder(disableBuilder = true))
public interface FieldDefinitionMapper {

    FieldDefinitionDto toDto(FieldDefinition entity);

    List<FieldDefinitionDto> toDtoList(List<FieldDefinition> entities);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "serviceDefinition", ignore = true)
    FieldDefinition toEntity(CreateFieldDefinitionRequest request);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "serviceDefinition", ignore = true)
    @Mapping(target = "fieldKey", ignore = true)
    void updateEntity(UpdateFieldDefinitionRequest request, @MappingTarget FieldDefinition entity);
}
