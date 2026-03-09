package com.eservices.sdui.interfaces.rest;

import com.eservices.common.api.ApiResponse;
import com.eservices.sdui.application.service.DescriptorResolverService;
import com.eservices.sdui.application.service.SduiCacheService;
import com.eservices.sdui.domain.model.FormDescriptor;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/sdui")
@RequiredArgsConstructor
public class SduiController {

    private final DescriptorResolverService resolverService;
    private final SduiCacheService cacheService;

    @GetMapping("/form/{serviceCode}")
    public ResponseEntity<ApiResponse<FormDescriptor>> getFormDescriptor(
            @PathVariable String serviceCode,
            @RequestHeader(value = "Accept-Language", defaultValue = "en") String locale) {

        String normalizedLocale = locale.startsWith("ar") ? "ar" : "en";

        // Check cache first
        return cacheService.get(serviceCode, normalizedLocale)
                .map(cached -> ResponseEntity.ok(ApiResponse.ok(cached)))
                .orElseGet(() -> {
                    FormDescriptor descriptor = resolverService.resolve(serviceCode, normalizedLocale);
                    cacheService.put(serviceCode, normalizedLocale, descriptor);
                    return ResponseEntity.ok(ApiResponse.ok(descriptor));
                });
    }

    @PostMapping("/cache/invalidate/{serviceCode}")
    public ResponseEntity<ApiResponse<Void>> invalidateCache(@PathVariable String serviceCode) {
        cacheService.invalidate(serviceCode);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }
}
