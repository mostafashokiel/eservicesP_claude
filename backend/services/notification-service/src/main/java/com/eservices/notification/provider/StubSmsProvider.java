package com.eservices.notification.provider;

import com.eservices.notification.domain.Notification;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Slf4j
@Component
public class StubSmsProvider implements NotificationProvider {

    @Override
    public String getProviderName() {
        return "STUB_SMS";
    }

    @Override
    public ProviderResult send(Notification notification) {
        log.info("[STUB SMS] To: {} | Body: {}", notification.getRecipient(), notification.getBody());
        String messageId = "sms-" + UUID.randomUUID().toString().substring(0, 8);
        return ProviderResult.success(messageId, "Stub SMS delivered");
    }
}
