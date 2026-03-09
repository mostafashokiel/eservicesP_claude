package com.eservices.notification.provider;

import com.eservices.notification.domain.Notification;

public interface NotificationProvider {
    String getProviderName();
    ProviderResult send(Notification notification);
}
