package com.eservices.notification.service;

import com.eservices.notification.domain.NotificationChannel;
import com.eservices.notification.provider.NotificationProvider;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Component
public class NotificationDispatcher {

    private final Map<String, NotificationProvider> providers;

    public NotificationDispatcher(List<NotificationProvider> providerList) {
        this.providers = providerList.stream()
                .collect(Collectors.toMap(NotificationProvider::getProviderName, Function.identity()));
    }

    public NotificationProvider getProvider(NotificationChannel channel) {
        return switch (channel) {
            case EMAIL -> providers.get("STUB_EMAIL");
            case SMS -> providers.get("STUB_SMS");
            case PUSH, IN_APP -> providers.get("STUB_EMAIL"); // fallback to email stub
        };
    }
}
