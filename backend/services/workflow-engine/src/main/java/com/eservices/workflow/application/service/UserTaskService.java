package com.eservices.workflow.application.service;

import com.eservices.workflow.application.dto.ClaimTaskRequest;
import com.eservices.workflow.application.dto.CompleteTaskRequest;
import com.eservices.workflow.application.dto.UserTaskDto;
import com.eservices.workflow.application.mapper.WorkflowMapper;
import com.eservices.workflow.domain.event.TaskCompletedEvent;
import com.eservices.workflow.domain.model.UserTask;
import com.eservices.workflow.domain.model.UserTaskStatus;
import com.eservices.workflow.domain.model.WorkflowInstance;
import com.eservices.workflow.domain.repository.UserTaskRepository;
import com.eservices.workflow.domain.repository.WorkflowInstanceRepository;
import com.eservices.workflow.infrastructure.adapter.CamundaEngineAdapter;
import com.eservices.workflow.infrastructure.messaging.WorkflowEventPublisher;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserTaskService {

    private final UserTaskRepository userTaskRepository;
    private final WorkflowInstanceRepository workflowInstanceRepository;
    private final CamundaEngineAdapter camundaEngineAdapter;
    private final WorkflowEventPublisher eventPublisher;
    private final WorkflowMapper workflowMapper;

    @Transactional(readOnly = true)
    public Page<UserTaskDto> listByCandidateGroup(String group, Pageable pageable) {
        return userTaskRepository.findByCandidateGroup(group, pageable)
                .map(workflowMapper::toTaskDto);
    }

    @Transactional(readOnly = true)
    public Page<UserTaskDto> listByAssignee(String assignee, Pageable pageable) {
        return userTaskRepository.findByAssignee(assignee, pageable)
                .map(workflowMapper::toTaskDto);
    }

    @Transactional(readOnly = true)
    public UserTaskDto getByTaskId(String taskId) {
        UserTask task = findByTaskId(taskId);
        return workflowMapper.toTaskDto(task);
    }

    @Transactional
    public UserTaskDto claimTask(String taskId, ClaimTaskRequest request) {
        UserTask task = findByTaskId(taskId);

        if (task.getStatus() != UserTaskStatus.CREATED) {
            throw new IllegalStateException("Task " + taskId + " cannot be claimed. Current status: " + task.getStatus());
        }

        camundaEngineAdapter.claimTask(taskId, request.getAssignee());

        task.setAssignee(request.getAssignee());
        task.setStatus(UserTaskStatus.CLAIMED);
        task.setClaimedAt(Instant.now());
        task = userTaskRepository.save(task);

        log.info("Task {} claimed by {}", taskId, request.getAssignee());
        return workflowMapper.toTaskDto(task);
    }

    @Transactional
    public UserTaskDto completeTask(String taskId, CompleteTaskRequest request) {
        UserTask task = findByTaskId(taskId);

        if (task.getStatus() != UserTaskStatus.CREATED && task.getStatus() != UserTaskStatus.CLAIMED) {
            throw new IllegalStateException("Task " + taskId + " cannot be completed. Current status: " + task.getStatus());
        }

        Map<String, Object> variables = request.getVariables() != null ? new HashMap<>(request.getVariables()) : new HashMap<>();
        variables.put("outcome", request.getOutcome());

        camundaEngineAdapter.completeTask(taskId, variables);

        task.setAssignee(request.getAssignee());
        task.setStatus(UserTaskStatus.COMPLETED);
        task.setCompletedAt(Instant.now());
        task = userTaskRepository.save(task);

        UUID caseId = null;
        if (task.getWorkflowInstanceId() != null) {
            caseId = workflowInstanceRepository.findById(task.getWorkflowInstanceId())
                    .map(WorkflowInstance::getCaseId)
                    .orElse(null);
        }

        TaskCompletedEvent event = TaskCompletedEvent.builder()
                .taskId(taskId)
                .assignee(request.getAssignee())
                .caseId(caseId)
                .processInstanceId(task.getProcessInstanceId())
                .outcome(request.getOutcome())
                .build();
        eventPublisher.publishTaskCompleted(event);

        log.info("Task {} completed by {} with outcome '{}'", taskId, request.getAssignee(), request.getOutcome());
        return workflowMapper.toTaskDto(task);
    }

    private UserTask findByTaskId(String taskId) {
        return userTaskRepository.findByTaskId(taskId)
                .orElseThrow(() -> new IllegalArgumentException("User task not found: " + taskId));
    }
}
