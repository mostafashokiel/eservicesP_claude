package com.eservices.metadata.domain.model;

import com.eservices.common.domain.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "service_definition", schema = "schema_metadata")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceDefinition extends BaseEntity {

    @Column(name = "service_code", unique = true, nullable = false)
    private String serviceCode;

    @Column(name = "name_en", nullable = false)
    private String nameEn;

    @Column(name = "name_ar", nullable = false)
    private String nameAr;

    @Column(name = "description_en")
    private String descriptionEn;

    @Column(name = "description_ar")
    private String descriptionAr;

    @Column(name = "category")
    private String category;

    @Column(name = "version_number", nullable = false)
    @Builder.Default
    private int versionNumber = 1;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    @Builder.Default
    private ServiceStatus status = ServiceStatus.DRAFT;

    @OneToMany(mappedBy = "serviceDefinition", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("displayOrder ASC")
    @Builder.Default
    private List<FieldDefinition> fields = new ArrayList<>();

    @OneToMany(mappedBy = "serviceDefinition", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<DocumentDefinition> documents = new ArrayList<>();

    @OneToMany(mappedBy = "serviceDefinition", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<FeeDefinition> fees = new ArrayList<>();

    public void addField(FieldDefinition field) {
        fields.add(field);
        field.setServiceDefinition(this);
    }

    public void addDocument(DocumentDefinition doc) {
        documents.add(doc);
        doc.setServiceDefinition(this);
    }

    public void addFee(FeeDefinition fee) {
        fees.add(fee);
        fee.setServiceDefinition(this);
    }

    public void publish() {
        if (this.status != ServiceStatus.DRAFT && this.status != ServiceStatus.PUBLISHED) {
            throw new IllegalStateException("Cannot publish from status: " + this.status);
        }
        this.status = ServiceStatus.PUBLISHED;
        this.versionNumber++;
    }
}
