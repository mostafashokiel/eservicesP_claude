package com.eservices.notification.provider;

import com.eservices.notification.domain.Notification;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Slf4j
@Component
public class StubEmailProvider implements NotificationProvider {

    @Override
    public String getProviderName() {
        return "STUB_EMAIL";
    }

    @Override
    public ProviderResult send(Notification notification) {
        log.info("[STUB EMAIL] To: {} | Subject: {} | Body: {}",
                notification.getRecipient(), notification.getSubject(), notification.getBody());
        String messageId = "email-" + UUID.randomUUID().toString().substring(0, 8);
        return ProviderResult.success(messageId, "Stub email delivered");
    }
}
