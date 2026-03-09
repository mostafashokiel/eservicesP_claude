package com.eservices.sdui.application.service;

import com.eservices.sdui.domain.model.*;
import com.eservices.sdui.infrastructure.client.MetadataServiceClient;
import com.eservices.sdui.infrastructure.client.dto.*;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class DescriptorResolverService {

    private final MetadataServiceClient metadataClient;
    private final ObjectMapper objectMapper;

    public FormDescriptor resolve(String serviceCode, String locale) {
        ServiceDefinitionResponse sd = metadataClient.getByServiceCode(serviceCode);
        boolean isArabic = "ar".equalsIgnoreCase(locale);

        List<ComponentDescriptor> components = sd.getFields().stream()
                .sorted(Comparator.comparingInt(FieldDefinitionResponse::getDisplayOrder))
                .map(field -> resolveField(field, isArabic))
                .collect(Collectors.toList());

        List<DocumentRequirement> documents = sd.getDocuments().stream()
                .map(doc -> DocumentRequirement.builder()
                        .documentCode(doc.getDocumentCode())
                        .name(isArabic ? doc.getNameAr() : doc.getNameEn())
                        .required(doc.isRequired())
                        .allowedMimeTypes(doc.getAllowedMimeTypes())
                        .maxSizeBytes(doc.getMaxSizeBytes())
                        .ocrEnabled(doc.isOcrEnabled())
                        .build())
                .collect(Collectors.toList());

        List<FeeItem> fees = sd.getFees().stream()
                .map(fee -> FeeItem.builder()
                        .feeCode(fee.getFeeCode())
                        .name(isArabic ? fee.getNameAr() : fee.getNameEn())
                        .amount(fee.getAmount())
                        .currency(fee.getCurrency())
                        .mandatory(fee.isMandatory())
                        .build())
                .collect(Collectors.toList());

        return FormDescriptor.builder()
                .serviceCode(sd.getServiceCode())
                .serviceName(isArabic ? sd.getNameAr() : sd.getNameEn())
                .locale(locale)
                .version(sd.getVersionNumber())
                .components(components)
                .documents(documents)
                .fees(fees)
                .build();
    }

    private ComponentDescriptor resolveField(FieldDefinitionResponse field, boolean isArabic) {
        ComponentDescriptor.ComponentDescriptorBuilder builder = ComponentDescriptor.builder()
                .type(ComponentType.valueOf(field.getFieldType()))
                .key(field.getFieldKey())
                .label(isArabic ? field.getLabelAr() : field.getLabelEn())
                .placeholder(isArabic ? field.getPlaceholderAr() : field.getPlaceholderEn())
                .required(field.isRequired())
                .displayOrder(field.getDisplayOrder());

        // Validators
        List<ValidatorDescriptor> validators = new ArrayList<>();
        if (field.isRequired()) {
            validators.add(ValidatorDescriptor.builder()
                    .type(ValidatorDescriptor.ValidatorType.REQUIRED)
                    .message(isArabic ? "\u0647\u0630\u0627 \u0627\u0644\u062D\u0642\u0644 \u0645\u0637\u0644\u0648\u0628" : "This field is required")
                    .build());
        }
        if (field.getMinLength() != null) {
            validators.add(ValidatorDescriptor.builder()
                    .type(ValidatorDescriptor.ValidatorType.MIN_LENGTH)
                    .value(String.valueOf(field.getMinLength()))
                    .message(isArabic ? "\u0627\u0644\u062D\u062F \u0627\u0644\u0623\u062F\u0646\u0649 " + field.getMinLength() + " \u062D\u0631\u0641" :
                            "Minimum " + field.getMinLength() + " characters")
                    .build());
        }
        if (field.getMaxLength() != null) {
            validators.add(ValidatorDescriptor.builder()
                    .type(ValidatorDescriptor.ValidatorType.MAX_LENGTH)
                    .value(String.valueOf(field.getMaxLength()))
                    .message(isArabic ? "\u0627\u0644\u062D\u062F \u0627\u0644\u0623\u0642\u0635\u0649 " + field.getMaxLength() + " \u062D\u0631\u0641" :
                            "Maximum " + field.getMaxLength() + " characters")
                    .build());
        }
        if (field.getValidationRegex() != null) {
            validators.add(ValidatorDescriptor.builder()
                    .type(ValidatorDescriptor.ValidatorType.PATTERN)
                    .value(field.getValidationRegex())
                    .message(isArabic ? "\u0635\u064A\u063A\u0629 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629" : "Invalid format")
                    .build());
        }
        builder.validators(validators);

        // Options (for DROPDOWN, RADIO, CHECKBOX)
        if (field.getOptionsJson() != null) {
            try {
                List<OptionDescriptor> options = objectMapper.readValue(
                        field.getOptionsJson(), new TypeReference<>() {});
                builder.options(options);
            } catch (Exception e) {
                log.warn("Failed to parse options JSON for field {}", field.getFieldKey(), e);
            }
        }

        // Condition
        if (field.getConditionJson() != null) {
            try {
                ConditionDescriptor condition = objectMapper.readValue(
                        field.getConditionJson(), ConditionDescriptor.class);
                builder.condition(condition);
            } catch (Exception e) {
                log.warn("Failed to parse condition JSON for field {}", field.getFieldKey(), e);
            }
        }

        return builder.build();
    }
}
