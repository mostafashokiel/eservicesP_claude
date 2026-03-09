package com.eservices.workflow.domain.repository;

import com.eservices.workflow.domain.model.UserTask;
import com.eservices.workflow.domain.model.UserTaskStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserTaskRepository extends JpaRepository<UserTask, UUID> {

    Optional<UserTask> findByTaskId(String taskId);

    Page<UserTask> findByCandidateGroup(String candidateGroup, Pageable pageable);

    Page<UserTask> findByAssignee(String assignee, Pageable pageable);

    List<UserTask> findByWorkflowInstanceId(UUID workflowInstanceId);

    Page<UserTask> findByStatus(UserTaskStatus status, Pageable pageable);

    List<UserTask> findByProcessInstanceIdAndStatus(String processInstanceId, UserTaskStatus status);
}
