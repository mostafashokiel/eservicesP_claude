package com.eservices.metadata.application.mapper;

import com.eservices.metadata.application.dto.CreateDocumentDefinitionRequest;
import com.eservices.metadata.application.dto.DocumentDefinitionDto;
import com.eservices.metadata.application.dto.UpdateDocumentDefinitionRequest;
import com.eservices.metadata.domain.model.DocumentDefinition;
import org.mapstruct.*;

import java.util.List;

@Mapper(componentModel = "spring",
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE,
        builder = @Builder(disableBuilder = true))
public interface DocumentDefinitionMapper {

    DocumentDefinitionDto toDto(DocumentDefinition entity);

    List<DocumentDefinitionDto> toDtoList(List<DocumentDefinition> entities);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "serviceDefinition", ignore = true)
    DocumentDefinition toEntity(CreateDocumentDefinitionRequest request);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "serviceDefinition", ignore = true)
    @Mapping(target = "documentCode", ignore = true)
    void updateEntity(UpdateDocumentDefinitionRequest request, @MappingTarget DocumentDefinition entity);
}
