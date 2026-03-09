package com.eservices.workflow.application.service;

import com.eservices.workflow.application.dto.ClaimTaskRequest;
import com.eservices.workflow.application.dto.CompleteTaskRequest;
import com.eservices.workflow.application.dto.UserTaskDto;
import com.eservices.workflow.application.mapper.WorkflowMapper;
import com.eservices.workflow.domain.model.UserTask;
import com.eservices.workflow.domain.model.UserTaskStatus;
import com.eservices.workflow.domain.model.WorkflowInstance;
import com.eservices.workflow.domain.model.WorkflowInstanceStatus;
import com.eservices.workflow.domain.repository.UserTaskRepository;
import com.eservices.workflow.domain.repository.WorkflowInstanceRepository;
import com.eservices.workflow.infrastructure.adapter.CamundaEngineAdapter;
import com.eservices.workflow.infrastructure.messaging.WorkflowEventPublisher;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.HashMap;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserTaskServiceTest {

    @Mock
    private UserTaskRepository userTaskRepository;

    @Mock
    private WorkflowInstanceRepository workflowInstanceRepository;

    @Mock
    private CamundaEngineAdapter camundaEngineAdapter;

    @Mock
    private WorkflowEventPublisher eventPublisher;

    @Mock
    private WorkflowMapper workflowMapper;

    @InjectMocks
    private UserTaskService userTaskService;

    private String taskId;
    private UUID workflowInstanceId;
    private UUID caseId;
    private UserTask userTask;
    private UserTaskDto userTaskDto;

    @BeforeEach
    void setUp() {
        taskId = "camunda-task-123";
        workflowInstanceId = UUID.randomUUID();
        caseId = UUID.randomUUID();

        userTask = UserTask.builder()
                .taskId(taskId)
                .processInstanceId("process-123")
                .workflowInstanceId(workflowInstanceId)
                .taskName("Review Application")
                .taskDefinitionKey("review_task")
                .candidateGroup("reviewers")
                .status(UserTaskStatus.CREATED)
                .build();
        userTask.setId(UUID.randomUUID());
        userTask.setCreatedAt(Instant.now());
        userTask.setUpdatedAt(Instant.now());

        userTaskDto = UserTaskDto.builder()
                .id(userTask.getId())
                .taskId(taskId)
                .processInstanceId("process-123")
                .workflowInstanceId(workflowInstanceId)
                .taskName("Review Application")
                .taskDefinitionKey("review_task")
                .candidateGroup("reviewers")
                .status("CREATED")
                .build();
    }

    @Test
    void claimTask_shouldSetAssigneeAndUpdateStatus() {
        ClaimTaskRequest request = ClaimTaskRequest.builder()
                .assignee("officer1")
                .build();

        when(userTaskRepository.findByTaskId(taskId)).thenReturn(Optional.of(userTask));
        doNothing().when(camundaEngineAdapter).claimTask(anyString(), anyString());
        when(userTaskRepository.save(any(UserTask.class))).thenReturn(userTask);

        UserTaskDto claimedDto = UserTaskDto.builder()
                .id(userTask.getId())
                .taskId(taskId)
                .assignee("officer1")
                .status("CLAIMED")
                .build();
        when(workflowMapper.toTaskDto(any(UserTask.class))).thenReturn(claimedDto);

        UserTaskDto result = userTaskService.claimTask(taskId, request);

        assertThat(result).isNotNull();
        assertThat(result.getAssignee()).isEqualTo("officer1");
        assertThat(result.getStatus()).isEqualTo("CLAIMED");
        verify(camundaEngineAdapter).claimTask(taskId, "officer1");
        verify(userTaskRepository).save(any(UserTask.class));
    }

    @Test
    void claimTask_shouldThrowWhenTaskAlreadyClaimed() {
        userTask.setStatus(UserTaskStatus.CLAIMED);
        userTask.setAssignee("other-officer");

        ClaimTaskRequest request = ClaimTaskRequest.builder()
                .assignee("officer1")
                .build();

        when(userTaskRepository.findByTaskId(taskId)).thenReturn(Optional.of(userTask));

        assertThatThrownBy(() -> userTaskService.claimTask(taskId, request))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("cannot be claimed");
    }

    @Test
    void claimTask_shouldThrowWhenTaskNotFound() {
        ClaimTaskRequest request = ClaimTaskRequest.builder()
                .assignee("officer1")
                .build();

        when(userTaskRepository.findByTaskId("unknown-task")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userTaskService.claimTask("unknown-task", request))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("User task not found");
    }

    @Test
    void completeTask_shouldCompleteAndPublishEvent() {
        userTask.setStatus(UserTaskStatus.CLAIMED);
        userTask.setAssignee("officer1");

        CompleteTaskRequest request = CompleteTaskRequest.builder()
                .assignee("officer1")
                .outcome("APPROVED")
                .variables(new HashMap<>())
                .build();

        WorkflowInstance instance = WorkflowInstance.builder()
                .caseId(caseId)
                .status(WorkflowInstanceStatus.ACTIVE)
                .build();
        instance.setId(workflowInstanceId);

        when(userTaskRepository.findByTaskId(taskId)).thenReturn(Optional.of(userTask));
        doNothing().when(camundaEngineAdapter).completeTask(anyString(), any());
        when(userTaskRepository.save(any(UserTask.class))).thenReturn(userTask);
        when(workflowInstanceRepository.findById(workflowInstanceId)).thenReturn(Optional.of(instance));
        doNothing().when(eventPublisher).publishTaskCompleted(any());

        UserTaskDto completedDto = UserTaskDto.builder()
                .id(userTask.getId())
                .taskId(taskId)
                .assignee("officer1")
                .status("COMPLETED")
                .build();
        when(workflowMapper.toTaskDto(any(UserTask.class))).thenReturn(completedDto);

        UserTaskDto result = userTaskService.completeTask(taskId, request);

        assertThat(result).isNotNull();
        assertThat(result.getStatus()).isEqualTo("COMPLETED");
        verify(camundaEngineAdapter).completeTask(eq(taskId), any());
        verify(eventPublisher).publishTaskCompleted(any());
    }

    @Test
    void completeTask_shouldThrowWhenTaskAlreadyCompleted() {
        userTask.setStatus(UserTaskStatus.COMPLETED);

        CompleteTaskRequest request = CompleteTaskRequest.builder()
                .assignee("officer1")
                .outcome("APPROVED")
                .build();

        when(userTaskRepository.findByTaskId(taskId)).thenReturn(Optional.of(userTask));

        assertThatThrownBy(() -> userTaskService.completeTask(taskId, request))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("cannot be completed");
    }

    @Test
    void completeTask_shouldWorkForCreatedTask() {
        userTask.setStatus(UserTaskStatus.CREATED);

        CompleteTaskRequest request = CompleteTaskRequest.builder()
                .assignee("officer1")
                .outcome("APPROVED")
                .variables(new HashMap<>())
                .build();

        when(userTaskRepository.findByTaskId(taskId)).thenReturn(Optional.of(userTask));
        doNothing().when(camundaEngineAdapter).completeTask(anyString(), any());
        when(userTaskRepository.save(any(UserTask.class))).thenReturn(userTask);
        when(workflowInstanceRepository.findById(workflowInstanceId)).thenReturn(Optional.empty());
        doNothing().when(eventPublisher).publishTaskCompleted(any());

        UserTaskDto completedDto = UserTaskDto.builder()
                .id(userTask.getId())
                .taskId(taskId)
                .status("COMPLETED")
                .build();
        when(workflowMapper.toTaskDto(any(UserTask.class))).thenReturn(completedDto);

        UserTaskDto result = userTaskService.completeTask(taskId, request);

        assertThat(result).isNotNull();
        assertThat(result.getStatus()).isEqualTo("COMPLETED");
        verify(camundaEngineAdapter).completeTask(eq(taskId), any());
    }
}
