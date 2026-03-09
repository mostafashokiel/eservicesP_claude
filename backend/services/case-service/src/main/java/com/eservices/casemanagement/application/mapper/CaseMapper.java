package com.eservices.casemanagement.application.mapper;

import com.eservices.casemanagement.application.dto.*;
import com.eservices.casemanagement.domain.model.*;
import org.mapstruct.*;

import java.util.List;

@Mapper(componentModel = "spring")
public interface CaseMapper {

    @Mapping(target = "status", expression = "java(entity.getStatus().name())")
    @Mapping(target = "priority", expression = "java(entity.getPriority().name())")
    @Mapping(target = "statusHistory", source = "statusHistory")
    @Mapping(target = "documents", source = "documents")
    @Mapping(target = "notes", source = "notes")
    @Mapping(target = "assignments", source = "assignments")
    CaseApplicationDto toDto(CaseApplication entity);

    List<CaseApplicationDto> toDtoList(List<CaseApplication> entities);

    @Mapping(target = "fromStatus", expression = "java(entity.getFromStatus() != null ? entity.getFromStatus().name() : null)")
    @Mapping(target = "toStatus", expression = "java(entity.getToStatus().name())")
    CaseStatusHistoryDto toHistoryDto(CaseStatusHistory entity);

    CaseDocumentDto toDocumentDto(CaseDocument entity);

    @Mapping(target = "visibility", expression = "java(entity.getVisibility().name())")
    CaseNoteDto toNoteDto(CaseNote entity);

    CaseAssignmentDto toAssignmentDto(CaseAssignment entity);
}
