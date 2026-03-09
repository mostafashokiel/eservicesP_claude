package com.eservices.metadata.application.mapper;

import com.eservices.metadata.application.dto.ConditionRuleDto;
import com.eservices.metadata.application.dto.CreateConditionRuleRequest;
import com.eservices.metadata.domain.model.ConditionRule;
import org.mapstruct.*;

import java.util.List;

@Mapper(componentModel = "spring",
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE,
        builder = @Builder(disableBuilder = true))
public interface ConditionRuleMapper {

    @Mapping(source = "fieldDefinition.id", target = "fieldDefinitionId")
    ConditionRuleDto toDto(ConditionRule entity);

    List<ConditionRuleDto> toDtoList(List<ConditionRule> entities);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "fieldDefinition", ignore = true)
    ConditionRule toEntity(CreateConditionRuleRequest request);
}
