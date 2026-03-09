package com.eservices.metadata.domain.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UuidGenerator;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "service_addon_link", schema = "schema_metadata")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ServiceAddonLink {
    @Id
    @UuidGenerator
    @Column(updatable = false, nullable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_service_id", nullable = false)
    private ServiceDefinition parentService;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "addon_service_id", nullable = false)
    private ServiceDefinition addonService;

    @Column(name = "link_type", nullable = false)
    @Builder.Default
    private String linkType = "ADDON";

    @Column(name = "display_order")
    @Builder.Default
    private int displayOrder = 0;

    @Column(name = "mandatory")
    @Builder.Default
    private boolean mandatory = false;

    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = Instant.now();
    }
}
