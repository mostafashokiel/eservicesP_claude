package com.eservices.notification.provider;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProviderResult {
    private boolean success;
    private String messageId;
    private String response;
    private String errorMessage;

    public static ProviderResult success(String messageId, String response) {
        return ProviderResult.builder().success(true).messageId(messageId).response(response).build();
    }

    public static ProviderResult failure(String errorMessage) {
        return ProviderResult.builder().success(false).errorMessage(errorMessage).build();
    }
}
