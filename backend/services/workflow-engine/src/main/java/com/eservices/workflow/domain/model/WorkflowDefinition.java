package com.eservices.workflow.domain.model;

import com.eservices.common.domain.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.util.UUID;

@Entity
@Table(name = "workflow_definition", schema = "schema_workflow")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WorkflowDefinition extends BaseEntity {

    @Column(name = "service_definition_id", nullable = false)
    private UUID serviceDefinitionId;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "description")
    private String description;

    @Column(name = "bpmn_xml", nullable = false, columnDefinition = "text")
    private String bpmnXml;

    @Column(name = "version_tag")
    private String versionTag;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private WorkflowDefinitionStatus status;

    @Column(name = "deployment_id")
    private String deploymentId;

    @Column(name = "process_definition_key")
    private String processDefinitionKey;
}
