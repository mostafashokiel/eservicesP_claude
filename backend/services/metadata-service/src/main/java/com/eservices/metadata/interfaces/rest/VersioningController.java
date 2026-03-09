package com.eservices.metadata.interfaces.rest;

import com.eservices.common.api.ApiResponse;
import com.eservices.metadata.application.dto.ServiceDefinitionDto;
import com.eservices.metadata.application.dto.ServiceVersionSnapshotDto;
import com.eservices.metadata.application.service.MetadataService;
import com.eservices.metadata.application.service.VersioningService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/metadata/services/{serviceId}/versions")
@RequiredArgsConstructor
public class VersioningController {

    private final VersioningService versioningService;
    private final MetadataService metadataService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ServiceVersionSnapshotDto>>> listVersions(
            @PathVariable UUID serviceId) {
        List<ServiceVersionSnapshotDto> versions = versioningService.listVersions(serviceId);
        return ResponseEntity.ok(ApiResponse.ok(versions));
    }

    @GetMapping("/{versionNumber}")
    public ResponseEntity<ApiResponse<ServiceVersionSnapshotDto>> getVersion(
            @PathVariable UUID serviceId, @PathVariable int versionNumber) {
        ServiceVersionSnapshotDto version = versioningService.getVersion(serviceId, versionNumber);
        return ResponseEntity.ok(ApiResponse.ok(version));
    }

    @PostMapping("/{versionNumber}/rollback")
    public ResponseEntity<ApiResponse<ServiceDefinitionDto>> rollback(
            @PathVariable UUID serviceId, @PathVariable int versionNumber) {
        versioningService.rollback(serviceId, versionNumber);
        ServiceDefinitionDto dto = metadataService.getById(serviceId);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }
}
