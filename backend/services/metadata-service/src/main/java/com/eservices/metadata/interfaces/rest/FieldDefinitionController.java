package com.eservices.metadata.interfaces.rest;

import com.eservices.common.api.ApiResponse;
import com.eservices.metadata.application.dto.*;
import com.eservices.metadata.application.service.FieldDefinitionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/metadata/services/{serviceId}/fields")
@RequiredArgsConstructor
public class FieldDefinitionController {

    private final FieldDefinitionService fieldDefinitionService;

    // --- Field CRUD ---

    @PostMapping
    public ResponseEntity<ApiResponse<FieldDefinitionDto>> addField(
            @PathVariable UUID serviceId,
            @Valid @RequestBody CreateFieldDefinitionRequest request) {
        FieldDefinitionDto dto = fieldDefinitionService.addField(serviceId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(dto));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<FieldDefinitionDto>>> listFields(
            @PathVariable UUID serviceId) {
        List<FieldDefinitionDto> list = fieldDefinitionService.listFields(serviceId);
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @PutMapping("/{fieldId}")
    public ResponseEntity<ApiResponse<FieldDefinitionDto>> updateField(
            @PathVariable UUID serviceId,
            @PathVariable UUID fieldId,
            @Valid @RequestBody UpdateFieldDefinitionRequest request) {
        FieldDefinitionDto dto = fieldDefinitionService.updateField(serviceId, fieldId, request);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @DeleteMapping("/{fieldId}")
    public ResponseEntity<ApiResponse<Void>> removeField(
            @PathVariable UUID serviceId,
            @PathVariable UUID fieldId) {
        fieldDefinitionService.removeField(serviceId, fieldId);
        return ResponseEntity.ok(ApiResponse.<Void>ok(null));
    }

    // --- Validation Rules ---

    @PostMapping("/{fieldId}/validation-rules")
    public ResponseEntity<ApiResponse<ValidationRuleDto>> addValidationRule(
            @PathVariable UUID serviceId,
            @PathVariable UUID fieldId,
            @Valid @RequestBody CreateValidationRuleRequest request) {
        ValidationRuleDto dto = fieldDefinitionService.addValidationRule(fieldId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(dto));
    }

    @GetMapping("/{fieldId}/validation-rules")
    public ResponseEntity<ApiResponse<List<ValidationRuleDto>>> listValidationRules(
            @PathVariable UUID serviceId,
            @PathVariable UUID fieldId) {
        List<ValidationRuleDto> list = fieldDefinitionService.listValidationRules(fieldId);
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @DeleteMapping("/{fieldId}/validation-rules/{ruleId}")
    public ResponseEntity<ApiResponse<Void>> removeValidationRule(
            @PathVariable UUID serviceId,
            @PathVariable UUID fieldId,
            @PathVariable UUID ruleId) {
        fieldDefinitionService.removeValidationRule(fieldId, ruleId);
        return ResponseEntity.ok(ApiResponse.<Void>ok(null));
    }

    // --- Condition Rules ---

    @PostMapping("/{fieldId}/condition-rules")
    public ResponseEntity<ApiResponse<ConditionRuleDto>> addConditionRule(
            @PathVariable UUID serviceId,
            @PathVariable UUID fieldId,
            @Valid @RequestBody CreateConditionRuleRequest request) {
        ConditionRuleDto dto = fieldDefinitionService.addConditionRule(fieldId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(dto));
    }

    @GetMapping("/{fieldId}/condition-rules")
    public ResponseEntity<ApiResponse<List<ConditionRuleDto>>> listConditionRules(
            @PathVariable UUID serviceId,
            @PathVariable UUID fieldId) {
        List<ConditionRuleDto> list = fieldDefinitionService.listConditionRules(fieldId);
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @DeleteMapping("/{fieldId}/condition-rules/{ruleId}")
    public ResponseEntity<ApiResponse<Void>> removeConditionRule(
            @PathVariable UUID serviceId,
            @PathVariable UUID fieldId,
            @PathVariable UUID ruleId) {
        fieldDefinitionService.removeConditionRule(fieldId, ruleId);
        return ResponseEntity.ok(ApiResponse.<Void>ok(null));
    }
}
