package com.eservices.metadata.application.mapper;

import com.eservices.metadata.application.dto.*;
import com.eservices.metadata.domain.model.WorkflowDefinition;
import org.mapstruct.*;

import java.util.List;

@Mapper(componentModel = "spring",
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE,
        builder = @Builder(disableBuilder = true))
public interface WorkflowDefinitionMapper {
    WorkflowDefinitionDto toDto(WorkflowDefinition entity);
    List<WorkflowDefinitionDto> toDtoList(List<WorkflowDefinition> entities);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "serviceDefinition", ignore = true)
    @Mapping(target = "status", ignore = true)
    WorkflowDefinition toEntity(CreateWorkflowDefinitionRequest request);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "serviceDefinition", ignore = true)
    @Mapping(target = "workflowCode", ignore = true)
    @Mapping(target = "status", ignore = true)
    void updateEntity(UpdateWorkflowDefinitionRequest request, @MappingTarget WorkflowDefinition entity);
}
