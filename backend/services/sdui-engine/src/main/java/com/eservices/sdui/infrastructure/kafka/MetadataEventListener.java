package com.eservices.sdui.infrastructure.kafka;

import com.eservices.sdui.application.service.SduiCacheService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class MetadataEventListener {

    private final SduiCacheService cacheService;
    private final ObjectMapper objectMapper;

    @KafkaListener(topics = "metadata.service_definition.published", groupId = "sdui-engine")
    public void onMetadataPublished(String message) {
        try {
            JsonNode node = objectMapper.readTree(message);
            String serviceCode = node.path("serviceCode").asText();
            if (!serviceCode.isEmpty()) {
                cacheService.invalidate(serviceCode);
                log.info("Cache invalidated for service: {} (metadata published event)", serviceCode);
            }
        } catch (Exception e) {
            log.error("Failed to process metadata published event", e);
        }
    }
}
