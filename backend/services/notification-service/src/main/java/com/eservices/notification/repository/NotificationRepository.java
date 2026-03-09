package com.eservices.notification.repository;

import com.eservices.notification.domain.Notification;
import com.eservices.notification.domain.NotificationChannel;
import com.eservices.notification.domain.NotificationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public interface NotificationRepository extends JpaRepository<Notification, UUID> {

    Page<Notification> findByReferenceTypeAndReferenceId(String referenceType, String referenceId, Pageable pageable);

    Page<Notification> findByRecipient(String recipient, Pageable pageable);

    Page<Notification> findByStatus(NotificationStatus status, Pageable pageable);

    @Query("SELECT n FROM Notification n WHERE n.status = 'RETRYING' AND n.nextRetryAt <= :now")
    List<Notification> findRetryable(@Param("now") Instant now);

    @Query("SELECT n.channel, n.status, COUNT(n) FROM Notification n GROUP BY n.channel, n.status")
    List<Object[]> countByChannelAndStatus();
}
