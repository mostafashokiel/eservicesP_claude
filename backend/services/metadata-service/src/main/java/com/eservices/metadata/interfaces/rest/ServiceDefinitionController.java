package com.eservices.metadata.interfaces.rest;

import com.eservices.common.api.ApiResponse;
import com.eservices.metadata.application.dto.*;
import com.eservices.metadata.application.service.MetadataService;
import com.eservices.metadata.domain.model.ServiceStatus;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/metadata/services")
@RequiredArgsConstructor
public class ServiceDefinitionController {

    private final MetadataService metadataService;

    @PostMapping
    public ResponseEntity<ApiResponse<ServiceDefinitionDto>> create(
            @Valid @RequestBody CreateServiceDefinitionRequest request) {
        ServiceDefinitionDto dto = metadataService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(dto));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ServiceDefinitionDto>> getById(@PathVariable UUID id) {
        ServiceDefinitionDto dto = metadataService.getById(id);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @GetMapping("/code/{serviceCode}")
    public ResponseEntity<ApiResponse<ServiceDefinitionDto>> getByServiceCode(
            @PathVariable String serviceCode) {
        ServiceDefinitionDto dto = metadataService.getByServiceCode(serviceCode);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ServiceDefinitionDto>>> list(
            @RequestParam(required = false) ServiceStatus status) {
        List<ServiceDefinitionDto> list = (status != null)
                ? metadataService.listByStatus(status)
                : metadataService.listAll();
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ServiceDefinitionDto>> update(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateServiceDefinitionRequest request) {
        ServiceDefinitionDto dto = metadataService.update(id, request);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @PutMapping("/{id}/publish")
    public ResponseEntity<ApiResponse<ServiceDefinitionDto>> publish(@PathVariable UUID id) {
        ServiceDefinitionDto dto = metadataService.publish(id);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @PostMapping("/{id}/clone")
    public ResponseEntity<ApiResponse<ServiceDefinitionDto>> clone(@PathVariable UUID id) {
        ServiceDefinitionDto dto = metadataService.cloneService(id);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(dto));
    }

    @PutMapping("/{id}/deprecate")
    public ResponseEntity<ApiResponse<ServiceDefinitionDto>> deprecate(@PathVariable UUID id) {
        ServiceDefinitionDto dto = metadataService.deprecate(id);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable UUID id) {
        metadataService.delete(id);
        return ResponseEntity.ok(ApiResponse.<Void>ok(null));
    }

    @GetMapping("/{id}/preview")
    public ResponseEntity<ApiResponse<ServiceDefinitionDto>> preview(@PathVariable UUID id) {
        ServiceDefinitionDto dto = metadataService.getById(id);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }
}
