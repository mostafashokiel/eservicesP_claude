package com.eservices.notification.controller;

import com.eservices.notification.domain.NotificationStatus;
import com.eservices.notification.dto.NotificationDto;
import com.eservices.notification.dto.NotificationTemplateDto;
import com.eservices.notification.dto.SendNotificationRequest;
import com.eservices.notification.service.NotificationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
public class NotificationController {
    private final NotificationService service;

    @PostMapping("/send")
    public ResponseEntity<Map<String, Object>> send(@Valid @RequestBody SendNotificationRequest request) {
        NotificationDto dto = service.send(request);
        return ResponseEntity.ok(Map.of("success", true, "data", dto));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(Map.of("success", true, "data", service.getById(id)));
    }

    @GetMapping("/by-reference")
    public ResponseEntity<Map<String, Object>> listByReference(
            @RequestParam String referenceType,
            @RequestParam String referenceId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<NotificationDto> result = service.listByReference(referenceType, referenceId, page, size);
        return ResponseEntity.ok(Map.of("success", true, "data", result));
    }

    @GetMapping("/by-recipient")
    public ResponseEntity<Map<String, Object>> listByRecipient(
            @RequestParam String recipient,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<NotificationDto> result = service.listByRecipient(recipient, page, size);
        return ResponseEntity.ok(Map.of("success", true, "data", result));
    }

    @GetMapping("/by-status")
    public ResponseEntity<Map<String, Object>> listByStatus(
            @RequestParam NotificationStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<NotificationDto> result = service.listByStatus(status, page, size);
        return ResponseEntity.ok(Map.of("success", true, "data", result));
    }

    @GetMapping("/templates")
    public ResponseEntity<Map<String, Object>> listTemplates() {
        List<NotificationTemplateDto> templates = service.listTemplates();
        return ResponseEntity.ok(Map.of("success", true, "data", templates));
    }
}
