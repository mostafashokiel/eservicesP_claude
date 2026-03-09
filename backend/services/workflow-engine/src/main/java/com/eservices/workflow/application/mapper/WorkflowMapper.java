package com.eservices.workflow.application.mapper;

import com.eservices.workflow.application.dto.UserTaskDto;
import com.eservices.workflow.application.dto.WorkflowDefinitionDto;
import com.eservices.workflow.application.dto.WorkflowInstanceDto;
import com.eservices.workflow.domain.model.UserTask;
import com.eservices.workflow.domain.model.WorkflowDefinition;
import com.eservices.workflow.domain.model.WorkflowInstance;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface WorkflowMapper {

    @Mapping(target = "status", expression = "java(entity.getStatus().name())")
    WorkflowDefinitionDto toDto(WorkflowDefinition entity);

    List<WorkflowDefinitionDto> toDtoList(List<WorkflowDefinition> entities);

    @Mapping(target = "status", expression = "java(entity.getStatus().name())")
    WorkflowInstanceDto toInstanceDto(WorkflowInstance entity);

    @Mapping(target = "status", expression = "java(entity.getStatus().name())")
    UserTaskDto toTaskDto(UserTask entity);

    List<UserTaskDto> toTaskDtoList(List<UserTask> entities);
}
