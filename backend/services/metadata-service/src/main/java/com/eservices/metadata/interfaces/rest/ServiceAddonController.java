package com.eservices.metadata.interfaces.rest;

import com.eservices.common.api.ApiResponse;
import com.eservices.metadata.application.dto.*;
import com.eservices.metadata.application.service.ServiceAddonService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/metadata/services/{serviceId}/addons")
@RequiredArgsConstructor
public class ServiceAddonController {

    private final ServiceAddonService addonService;

    @PostMapping
    public ResponseEntity<ApiResponse<ServiceAddonLinkDto>> addAddon(
            @PathVariable UUID serviceId,
            @Valid @RequestBody CreateServiceAddonLinkRequest request) {
        ServiceAddonLinkDto dto = addonService.addAddon(serviceId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(dto));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ServiceAddonLinkDto>>> listAddons(
            @PathVariable UUID serviceId) {
        List<ServiceAddonLinkDto> list = addonService.listAddons(serviceId);
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @DeleteMapping("/{linkId}")
    public ResponseEntity<ApiResponse<Void>> removeAddon(
            @PathVariable UUID serviceId, @PathVariable UUID linkId) {
        addonService.removeAddon(serviceId, linkId);
        return ResponseEntity.ok(ApiResponse.<Void>ok(null));
    }
}
