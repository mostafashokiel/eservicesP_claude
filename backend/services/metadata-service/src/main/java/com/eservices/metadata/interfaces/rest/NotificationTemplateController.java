package com.eservices.metadata.interfaces.rest;

import com.eservices.common.api.ApiResponse;
import com.eservices.metadata.application.dto.*;
import com.eservices.metadata.application.service.NotificationTemplateService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/metadata/services/{serviceId}/notifications")
@RequiredArgsConstructor
public class NotificationTemplateController {

    private final NotificationTemplateService templateService;

    @PostMapping
    public ResponseEntity<ApiResponse<NotificationTemplateDto>> create(
            @PathVariable UUID serviceId,
            @Valid @RequestBody CreateNotificationTemplateRequest request) {
        NotificationTemplateDto dto = templateService.create(serviceId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(dto));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<NotificationTemplateDto>>> list(
            @PathVariable UUID serviceId) {
        List<NotificationTemplateDto> list = templateService.list(serviceId);
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @GetMapping("/{templateId}")
    public ResponseEntity<ApiResponse<NotificationTemplateDto>> getById(
            @PathVariable UUID serviceId, @PathVariable UUID templateId) {
        NotificationTemplateDto dto = templateService.getById(templateId);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @PutMapping("/{templateId}")
    public ResponseEntity<ApiResponse<NotificationTemplateDto>> update(
            @PathVariable UUID serviceId, @PathVariable UUID templateId,
            @Valid @RequestBody UpdateNotificationTemplateRequest request) {
        NotificationTemplateDto dto = templateService.update(serviceId, templateId, request);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @DeleteMapping("/{templateId}")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable UUID serviceId, @PathVariable UUID templateId) {
        templateService.delete(serviceId, templateId);
        return ResponseEntity.ok(ApiResponse.<Void>ok(null));
    }
}
