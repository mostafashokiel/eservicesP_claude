package com.eservices.metadata.domain.model;

import com.eservices.common.domain.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "field_definition", schema = "schema_metadata")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FieldDefinition extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "service_definition_id", nullable = false)
    private ServiceDefinition serviceDefinition;

    @Column(name = "field_key", nullable = false)
    private String fieldKey;

    @Column(name = "label_en", nullable = false)
    private String labelEn;

    @Column(name = "label_ar", nullable = false)
    private String labelAr;

    @Enumerated(EnumType.STRING)
    @Column(name = "field_type", nullable = false)
    private FieldType fieldType;

    @Column(name = "required")
    @Builder.Default
    private boolean required = false;

    @Column(name = "display_order")
    @Builder.Default
    private int displayOrder = 0;

    @Column(name = "placeholder_en")
    private String placeholderEn;

    @Column(name = "placeholder_ar")
    private String placeholderAr;

    @Column(name = "validation_regex")
    private String validationRegex;

    @Column(name = "min_length")
    private Integer minLength;

    @Column(name = "max_length")
    private Integer maxLength;

    @Column(name = "options_json", columnDefinition = "jsonb")
    @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.JSON)
    private String optionsJson;

    @Column(name = "condition_json", columnDefinition = "jsonb")
    @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.JSON)
    private String conditionJson;
}
