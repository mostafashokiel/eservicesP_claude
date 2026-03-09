package com.eservices.metadata.application.mapper;

import com.eservices.metadata.application.dto.*;
import com.eservices.metadata.domain.model.NotificationTemplate;
import org.mapstruct.*;

import java.util.List;

@Mapper(componentModel = "spring",
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE,
        builder = @Builder(disableBuilder = true))
public interface NotificationTemplateMapper {
    NotificationTemplateDto toDto(NotificationTemplate entity);
    List<NotificationTemplateDto> toDtoList(List<NotificationTemplate> entities);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "serviceDefinition", ignore = true)
    @Mapping(target = "active", ignore = true)
    NotificationTemplate toEntity(CreateNotificationTemplateRequest request);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "serviceDefinition", ignore = true)
    @Mapping(target = "templateCode", ignore = true)
    void updateEntity(UpdateNotificationTemplateRequest request, @MappingTarget NotificationTemplate entity);
}
