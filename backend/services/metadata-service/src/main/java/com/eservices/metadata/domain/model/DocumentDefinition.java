package com.eservices.metadata.domain.model;

import com.eservices.common.domain.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "document_definition", schema = "schema_metadata")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DocumentDefinition extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "service_definition_id", nullable = false)
    private ServiceDefinition serviceDefinition;

    @Column(name = "document_code", nullable = false)
    private String documentCode;

    @Column(name = "name_en", nullable = false)
    private String nameEn;

    @Column(name = "name_ar", nullable = false)
    private String nameAr;

    @Column(name = "required")
    @Builder.Default
    private boolean required = true;

    @Column(name = "allowed_mime_types")
    @Builder.Default
    private String allowedMimeTypes = "application/pdf,image/jpeg,image/png";

    @Column(name = "max_size_bytes")
    @Builder.Default
    private long maxSizeBytes = 10485760L; // 10MB

    @Column(name = "ocr_enabled")
    @Builder.Default
    private boolean ocrEnabled = false;
}
