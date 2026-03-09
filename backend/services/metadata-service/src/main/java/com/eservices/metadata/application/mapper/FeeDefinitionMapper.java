package com.eservices.metadata.application.mapper;

import com.eservices.metadata.application.dto.CreateFeeDefinitionRequest;
import com.eservices.metadata.application.dto.FeeDefinitionDto;
import com.eservices.metadata.application.dto.UpdateFeeDefinitionRequest;
import com.eservices.metadata.domain.model.FeeDefinition;
import org.mapstruct.*;

import java.util.List;

@Mapper(componentModel = "spring",
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE,
        builder = @Builder(disableBuilder = true))
public interface FeeDefinitionMapper {

    FeeDefinitionDto toDto(FeeDefinition entity);

    List<FeeDefinitionDto> toDtoList(List<FeeDefinition> entities);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "serviceDefinition", ignore = true)
    FeeDefinition toEntity(CreateFeeDefinitionRequest request);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "serviceDefinition", ignore = true)
    @Mapping(target = "feeCode", ignore = true)
    void updateEntity(UpdateFeeDefinitionRequest request, @MappingTarget FeeDefinition entity);
}
