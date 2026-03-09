package com.eservices.metadata.application.service;

import com.eservices.metadata.application.dto.*;
import com.eservices.metadata.application.mapper.ConditionRuleMapper;
import com.eservices.metadata.application.mapper.FieldDefinitionMapper;
import com.eservices.metadata.application.mapper.ValidationRuleMapper;
import com.eservices.metadata.domain.model.ConditionRule;
import com.eservices.metadata.domain.model.FieldDefinition;
import com.eservices.metadata.domain.model.ServiceDefinition;
import com.eservices.metadata.domain.model.ValidationRule;
import com.eservices.metadata.domain.repository.*;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class FieldDefinitionService {

    private final ServiceDefinitionRepository serviceDefinitionRepository;
    private final FieldDefinitionRepository fieldDefinitionRepository;
    private final ValidationRuleRepository validationRuleRepository;
    private final ConditionRuleRepository conditionRuleRepository;
    private final FieldDefinitionMapper fieldMapper;
    private final ValidationRuleMapper validationRuleMapper;
    private final ConditionRuleMapper conditionRuleMapper;

    // --- Field CRUD ---

    public FieldDefinitionDto addField(UUID serviceId, CreateFieldDefinitionRequest request) {
        ServiceDefinition service = findServiceOrThrow(serviceId);
        FieldDefinition field = fieldMapper.toEntity(request);
        field.setServiceDefinition(service);
        field = fieldDefinitionRepository.save(field);
        log.info("Added field '{}' to service {}", field.getFieldKey(), serviceId);
        return fieldMapper.toDto(field);
    }

    @Transactional(readOnly = true)
    public List<FieldDefinitionDto> listFields(UUID serviceId) {
        assertServiceExists(serviceId);
        return fieldMapper.toDtoList(
                fieldDefinitionRepository.findByServiceDefinitionIdOrderByDisplayOrderAsc(serviceId));
    }

    public FieldDefinitionDto updateField(UUID serviceId, UUID fieldId, UpdateFieldDefinitionRequest request) {
        assertServiceExists(serviceId);
        FieldDefinition field = findFieldOrThrow(fieldId);
        fieldMapper.updateEntity(request, field);
        field = fieldDefinitionRepository.save(field);
        log.info("Updated field {} in service {}", fieldId, serviceId);
        return fieldMapper.toDto(field);
    }

    public void removeField(UUID serviceId, UUID fieldId) {
        assertServiceExists(serviceId);
        if (!fieldDefinitionRepository.existsById(fieldId)) {
            throw new EntityNotFoundException("FieldDefinition not found: " + fieldId);
        }
        fieldDefinitionRepository.deleteById(fieldId);
        log.info("Removed field {} from service {}", fieldId, serviceId);
    }

    // --- Validation Rules ---

    public ValidationRuleDto addValidationRule(UUID fieldId, CreateValidationRuleRequest request) {
        FieldDefinition field = findFieldOrThrow(fieldId);
        ValidationRule rule = validationRuleMapper.toEntity(request);
        rule.setFieldDefinition(field);
        rule = validationRuleRepository.save(rule);
        log.info("Added validation rule {} to field {}", rule.getRuleType(), fieldId);
        return validationRuleMapper.toDto(rule);
    }

    @Transactional(readOnly = true)
    public List<ValidationRuleDto> listValidationRules(UUID fieldId) {
        assertFieldExists(fieldId);
        return validationRuleMapper.toDtoList(
                validationRuleRepository.findByFieldDefinitionId(fieldId));
    }

    public void removeValidationRule(UUID fieldId, UUID ruleId) {
        assertFieldExists(fieldId);
        if (!validationRuleRepository.existsById(ruleId)) {
            throw new EntityNotFoundException("ValidationRule not found: " + ruleId);
        }
        validationRuleRepository.deleteById(ruleId);
        log.info("Removed validation rule {} from field {}", ruleId, fieldId);
    }

    // --- Condition Rules ---

    public ConditionRuleDto addConditionRule(UUID fieldId, CreateConditionRuleRequest request) {
        FieldDefinition field = findFieldOrThrow(fieldId);
        ConditionRule rule = conditionRuleMapper.toEntity(request);
        rule.setFieldDefinition(field);
        rule = conditionRuleRepository.save(rule);
        log.info("Added condition rule to field {}: {} {} {}", fieldId,
                request.getSourceFieldKey(), request.getOperator(), request.getAction());
        return conditionRuleMapper.toDto(rule);
    }

    @Transactional(readOnly = true)
    public List<ConditionRuleDto> listConditionRules(UUID fieldId) {
        assertFieldExists(fieldId);
        return conditionRuleMapper.toDtoList(
                conditionRuleRepository.findByFieldDefinitionId(fieldId));
    }

    public void removeConditionRule(UUID fieldId, UUID ruleId) {
        assertFieldExists(fieldId);
        if (!conditionRuleRepository.existsById(ruleId)) {
            throw new EntityNotFoundException("ConditionRule not found: " + ruleId);
        }
        conditionRuleRepository.deleteById(ruleId);
        log.info("Removed condition rule {} from field {}", ruleId, fieldId);
    }

    // --- Helpers ---

    private ServiceDefinition findServiceOrThrow(UUID serviceId) {
        return serviceDefinitionRepository.findById(serviceId)
                .orElseThrow(() -> new EntityNotFoundException("ServiceDefinition not found: " + serviceId));
    }

    private void assertServiceExists(UUID serviceId) {
        if (!serviceDefinitionRepository.existsById(serviceId)) {
            throw new EntityNotFoundException("ServiceDefinition not found: " + serviceId);
        }
    }

    private FieldDefinition findFieldOrThrow(UUID fieldId) {
        return fieldDefinitionRepository.findById(fieldId)
                .orElseThrow(() -> new EntityNotFoundException("FieldDefinition not found: " + fieldId));
    }

    private void assertFieldExists(UUID fieldId) {
        if (!fieldDefinitionRepository.existsById(fieldId)) {
            throw new EntityNotFoundException("FieldDefinition not found: " + fieldId);
        }
    }
}
