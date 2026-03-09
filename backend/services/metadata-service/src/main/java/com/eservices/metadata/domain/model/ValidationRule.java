package com.eservices.metadata.domain.model;

import com.eservices.common.domain.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "validation_rule", schema = "schema_metadata")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ValidationRule extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "field_definition_id", nullable = false)
    private FieldDefinition fieldDefinition;

    @Enumerated(EnumType.STRING)
    @Column(name = "rule_type", nullable = false)
    private RuleType ruleType;

    @Column(name = "rule_value")
    private String ruleValue;

    @Column(name = "error_message_en", nullable = false)
    private String errorMessageEn;

    @Column(name = "error_message_ar", nullable = false)
    private String errorMessageAr;

    @Column(name = "active")
    @Builder.Default
    private boolean active = true;
}
