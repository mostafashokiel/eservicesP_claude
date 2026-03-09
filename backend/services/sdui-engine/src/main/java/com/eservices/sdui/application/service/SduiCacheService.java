package com.eservices.sdui.application.service;

import com.eservices.sdui.domain.model.FormDescriptor;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class SduiCacheService {

    private static final String KEY_PREFIX = "sdui:";
    private static final Duration TTL = Duration.ofMinutes(30);

    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;

    public Optional<FormDescriptor> get(String serviceCode, String locale) {
        String key = buildKey(serviceCode, locale);
        String json = redisTemplate.opsForValue().get(key);
        if (json == null) return Optional.empty();
        try {
            return Optional.of(objectMapper.readValue(json, FormDescriptor.class));
        } catch (Exception e) {
            log.warn("Failed to deserialize cached descriptor for {}", key, e);
            return Optional.empty();
        }
    }

    public void put(String serviceCode, String locale, FormDescriptor descriptor) {
        String key = buildKey(serviceCode, locale);
        try {
            String json = objectMapper.writeValueAsString(descriptor);
            redisTemplate.opsForValue().set(key, json, TTL);
            log.debug("Cached SDUI descriptor: {}", key);
        } catch (Exception e) {
            log.warn("Failed to cache descriptor for {}", key, e);
        }
    }

    public void invalidate(String serviceCode) {
        String pattern = KEY_PREFIX + serviceCode + ":*";
        var keys = redisTemplate.keys(pattern);
        if (keys != null && !keys.isEmpty()) {
            redisTemplate.delete(keys);
            log.info("Invalidated {} cache entries for service {}", keys.size(), serviceCode);
        }
    }

    private String buildKey(String serviceCode, String locale) {
        return KEY_PREFIX + serviceCode + ":" + locale;
    }
}
