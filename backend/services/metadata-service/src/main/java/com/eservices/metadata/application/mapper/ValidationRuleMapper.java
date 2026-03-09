package com.eservices.metadata.application.mapper;

import com.eservices.metadata.application.dto.CreateValidationRuleRequest;
import com.eservices.metadata.application.dto.ValidationRuleDto;
import com.eservices.metadata.domain.model.ValidationRule;
import org.mapstruct.*;

import java.util.List;

@Mapper(componentModel = "spring",
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE,
        builder = @Builder(disableBuilder = true))
public interface ValidationRuleMapper {

    @Mapping(source = "fieldDefinition.id", target = "fieldDefinitionId")
    ValidationRuleDto toDto(ValidationRule entity);

    List<ValidationRuleDto> toDtoList(List<ValidationRule> entities);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "fieldDefinition", ignore = true)
    ValidationRule toEntity(CreateValidationRuleRequest request);
}
