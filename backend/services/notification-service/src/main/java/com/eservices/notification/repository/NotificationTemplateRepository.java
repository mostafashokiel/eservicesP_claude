package com.eservices.notification.repository;

import com.eservices.notification.domain.NotificationChannel;
import com.eservices.notification.domain.NotificationTemplate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface NotificationTemplateRepository extends JpaRepository<NotificationTemplate, UUID> {

    Optional<NotificationTemplate> findByTemplateCodeAndChannel(String templateCode, NotificationChannel channel);

    List<NotificationTemplate> findByTemplateCode(String templateCode);

    List<NotificationTemplate> findByActiveTrue();
}
