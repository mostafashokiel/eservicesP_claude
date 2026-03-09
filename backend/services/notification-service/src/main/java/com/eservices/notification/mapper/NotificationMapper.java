package com.eservices.notification.mapper;

import com.eservices.notification.domain.DeliveryLog;
import com.eservices.notification.domain.Notification;
import com.eservices.notification.domain.NotificationTemplate;
import com.eservices.notification.dto.DeliveryLogDto;
import com.eservices.notification.dto.NotificationDto;
import com.eservices.notification.dto.NotificationTemplateDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface NotificationMapper {

    @Mapping(target = "channel", expression = "java(notification.getChannel().name())")
    @Mapping(target = "status", expression = "java(notification.getStatus().name())")
    NotificationDto toDto(Notification notification);

    List<NotificationDto> toDtoList(List<Notification> notifications);

    @Mapping(target = "status", expression = "java(log.getStatus().name())")
    DeliveryLogDto toDeliveryLogDto(DeliveryLog log);

    @Mapping(target = "channel", expression = "java(template.getChannel().name())")
    NotificationTemplateDto toTemplateDto(NotificationTemplate template);

    List<NotificationTemplateDto> toTemplateDtoList(List<NotificationTemplate> templates);
}
