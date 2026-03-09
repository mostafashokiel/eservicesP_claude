package com.eservices.workflow.infrastructure.camunda;

import com.eservices.workflow.domain.event.WorkflowCompletedEvent;
import com.eservices.workflow.domain.model.UserTask;
import com.eservices.workflow.domain.model.UserTaskStatus;
import com.eservices.workflow.domain.model.WorkflowInstance;
import com.eservices.workflow.domain.model.WorkflowInstanceStatus;
import com.eservices.workflow.domain.repository.UserTaskRepository;
import com.eservices.workflow.domain.repository.WorkflowInstanceRepository;
import com.eservices.workflow.infrastructure.messaging.WorkflowEventPublisher;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.camunda.bpm.engine.delegate.DelegateExecution;
import org.camunda.bpm.engine.delegate.ExecutionListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Component
@RequiredArgsConstructor
@Slf4j
public class ProcessCompletionListener implements ExecutionListener {

    private final WorkflowInstanceRepository workflowInstanceRepository;
    private final UserTaskRepository userTaskRepository;
    private final WorkflowEventPublisher eventPublisher;

    @Override
    @Transactional
    public void notify(DelegateExecution execution) throws Exception {
        if (!ExecutionListener.EVENTNAME_END.equals(execution.getEventName())) {
            return;
        }

        if (execution.getProcessInstanceId().equals(execution.getId())) {
            String processInstanceId = execution.getProcessInstanceId();
            log.info("Process completed: processInstanceId={}", processInstanceId);

            Optional<WorkflowInstance> instanceOpt = workflowInstanceRepository.findByProcessInstanceId(processInstanceId);
            if (instanceOpt.isPresent()) {
                WorkflowInstance instance = instanceOpt.get();
                instance.setStatus(WorkflowInstanceStatus.COMPLETED);
                instance.setCompletedAt(Instant.now());
                workflowInstanceRepository.save(instance);

                List<UserTask> activeTasks = userTaskRepository
                        .findByProcessInstanceIdAndStatus(processInstanceId, UserTaskStatus.CREATED);
                for (UserTask task : activeTasks) {
                    task.setStatus(UserTaskStatus.CANCELLED);
                    task.setCompletedAt(Instant.now());
                }
                userTaskRepository.saveAll(activeTasks);

                String outcome = execution.hasVariable("outcome")
                        ? (String) execution.getVariable("outcome")
                        : "COMPLETED";

                WorkflowCompletedEvent event = WorkflowCompletedEvent.builder()
                        .workflowInstanceId(instance.getId())
                        .caseId(instance.getCaseId())
                        .processInstanceId(processInstanceId)
                        .outcome(outcome)
                        .build();

                eventPublisher.publishWorkflowCompleted(event);
                log.info("Marked workflow instance {} as COMPLETED", instance.getId());
            }
        }
    }
}
