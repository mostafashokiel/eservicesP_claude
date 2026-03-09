package com.eservices.workflow.infrastructure.camunda;

import com.eservices.workflow.domain.event.TaskCreatedEvent;
import com.eservices.workflow.domain.model.UserTask;
import com.eservices.workflow.domain.model.UserTaskStatus;
import com.eservices.workflow.domain.model.WorkflowInstance;
import com.eservices.workflow.domain.repository.UserTaskRepository;
import com.eservices.workflow.domain.repository.WorkflowInstanceRepository;
import com.eservices.workflow.infrastructure.messaging.WorkflowEventPublisher;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.camunda.bpm.engine.delegate.DelegateTask;
import org.camunda.bpm.engine.delegate.TaskListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class TaskCreationListener implements TaskListener {

    private final UserTaskRepository userTaskRepository;
    private final WorkflowInstanceRepository workflowInstanceRepository;
    private final WorkflowEventPublisher eventPublisher;

    @Override
    @Transactional
    public void notify(DelegateTask delegateTask) {
        if (!TaskListener.EVENTNAME_CREATE.equals(delegateTask.getEventName())) {
            return;
        }

        log.info("Task created: taskId={}, taskName={}, processInstanceId={}",
                delegateTask.getId(), delegateTask.getName(), delegateTask.getProcessInstanceId());

        String processInstanceId = delegateTask.getProcessInstanceId();
        Optional<WorkflowInstance> instanceOpt = workflowInstanceRepository.findByProcessInstanceId(processInstanceId);

        UUID workflowInstanceId = null;
        UUID caseId = null;
        if (instanceOpt.isPresent()) {
            workflowInstanceId = instanceOpt.get().getId();
            caseId = instanceOpt.get().getCaseId();
        }

        String candidateGroup = null;
        if (delegateTask.getCandidates() != null && !delegateTask.getCandidates().isEmpty()) {
            candidateGroup = delegateTask.getCandidates().iterator().next().getGroupId();
        }

        UserTask userTask = UserTask.builder()
                .taskId(delegateTask.getId())
                .processInstanceId(processInstanceId)
                .workflowInstanceId(workflowInstanceId)
                .taskName(delegateTask.getName())
                .taskDefinitionKey(delegateTask.getTaskDefinitionKey())
                .candidateGroup(candidateGroup)
                .assignee(delegateTask.getAssignee())
                .status(UserTaskStatus.CREATED)
                .build();

        userTaskRepository.save(userTask);

        TaskCreatedEvent event = TaskCreatedEvent.builder()
                .taskId(delegateTask.getId())
                .taskName(delegateTask.getName())
                .candidateGroup(candidateGroup)
                .caseId(caseId)
                .processInstanceId(processInstanceId)
                .workflowInstanceId(workflowInstanceId)
                .build();

        eventPublisher.publishTaskCreated(event);
    }
}
