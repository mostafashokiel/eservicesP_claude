package com.eservices.workflow.domain.model;

import com.eservices.common.domain.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "user_task", schema = "schema_workflow")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserTask extends BaseEntity {

    @Column(name = "task_id", nullable = false)
    private String taskId;

    @Column(name = "process_instance_id", nullable = false)
    private String processInstanceId;

    @Column(name = "workflow_instance_id")
    private UUID workflowInstanceId;

    @Column(name = "task_name")
    private String taskName;

    @Column(name = "task_definition_key")
    private String taskDefinitionKey;

    @Column(name = "candidate_group")
    private String candidateGroup;

    @Column(name = "assignee")
    private String assignee;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private UserTaskStatus status;

    @Column(name = "due_date")
    private Instant dueDate;

    @Column(name = "claimed_at")
    private Instant claimedAt;

    @Column(name = "completed_at")
    private Instant completedAt;

    @Column(name = "variables", columnDefinition = "jsonb")
    @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.JSON)
    private String variables;
}
