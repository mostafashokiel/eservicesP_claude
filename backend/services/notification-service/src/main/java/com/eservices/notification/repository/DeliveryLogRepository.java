package com.eservices.notification.repository;

import com.eservices.notification.domain.DeliveryLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface DeliveryLogRepository extends JpaRepository<DeliveryLog, UUID> {
    List<DeliveryLog> findByNotificationIdOrderByAttemptNumberAsc(UUID notificationId);
}
