package com.eservices.sdui.infrastructure.client;

import com.eservices.sdui.infrastructure.client.dto.ServiceDefinitionResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

@Component
@RequiredArgsConstructor
public class MetadataServiceClient {

    private final RestTemplate restTemplate;

    @Value("${sdui.metadata-service.base-url}")
    private String baseUrl;

    public ServiceDefinitionResponse getByServiceCode(String serviceCode) {
        String url = baseUrl + "/api/v1/metadata/services/code/" + serviceCode;
        var response = restTemplate.getForObject(url, ApiResponseWrapper.class);
        if (response == null || !response.isSuccess()) {
            throw new RuntimeException("Failed to fetch metadata for service: " + serviceCode);
        }
        return response.getData();
    }
}
