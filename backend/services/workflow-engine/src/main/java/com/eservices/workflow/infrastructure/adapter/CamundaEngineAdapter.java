package com.eservices.workflow.infrastructure.adapter;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.camunda.bpm.engine.RepositoryService;
import org.camunda.bpm.engine.RuntimeService;
import org.camunda.bpm.engine.TaskService;
import org.camunda.bpm.engine.repository.Deployment;
import org.camunda.bpm.engine.repository.ProcessDefinition;
import org.camunda.bpm.engine.runtime.ProcessInstance;
import org.camunda.bpm.engine.task.Task;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
@Slf4j
public class CamundaEngineAdapter {

    private final RepositoryService repositoryService;
    private final RuntimeService runtimeService;
    private final TaskService taskService;

    public Map<String, String> deployProcess(String name, String bpmnXml) {
        log.info("Deploying process definition: {}", name);
        Deployment deployment = repositoryService.createDeployment()
                .name(name)
                .addString(name + ".bpmn", bpmnXml)
                .deploy();

        ProcessDefinition processDefinition = repositoryService.createProcessDefinitionQuery()
                .deploymentId(deployment.getId())
                .singleResult();

        Map<String, String> result = new HashMap<>();
        result.put("deploymentId", deployment.getId());
        result.put("processDefinitionKey", processDefinition.getKey());
        log.info("Deployed process definition '{}' with deploymentId={}, key={}",
                name, deployment.getId(), processDefinition.getKey());
        return result;
    }

    public String startProcess(String processDefinitionKey, String businessKey, Map<String, Object> variables) {
        log.info("Starting process instance for key={}, businessKey={}", processDefinitionKey, businessKey);
        ProcessInstance instance = runtimeService.startProcessInstanceByKey(
                processDefinitionKey, businessKey, variables != null ? variables : new HashMap<>());
        log.info("Started process instance id={}", instance.getId());
        return instance.getId();
    }

    public void claimTask(String taskId, String assignee) {
        log.info("Claiming task {} for assignee {}", taskId, assignee);
        taskService.claim(taskId, assignee);
    }

    public void completeTask(String taskId, Map<String, Object> variables) {
        log.info("Completing task {} with variables {}", taskId, variables);
        taskService.complete(taskId, variables != null ? variables : new HashMap<>());
    }

    public List<Map<String, String>> getActiveTasksForProcess(String processInstanceId) {
        log.debug("Fetching active tasks for process instance {}", processInstanceId);
        List<Task> tasks = taskService.createTaskQuery()
                .processInstanceId(processInstanceId)
                .active()
                .list();

        return tasks.stream()
                .map(task -> {
                    Map<String, String> taskInfo = new HashMap<>();
                    taskInfo.put("taskId", task.getId());
                    taskInfo.put("taskName", task.getName());
                    taskInfo.put("taskDefinitionKey", task.getTaskDefinitionKey());
                    taskInfo.put("assignee", task.getAssignee());
                    return taskInfo;
                })
                .collect(Collectors.toList());
    }

    public void correlateMessage(String messageName, String businessKey, Map<String, Object> variables) {
        log.info("Correlating message '{}' for businessKey={}", messageName, businessKey);
        runtimeService.correlateMessage(messageName, businessKey, variables != null ? variables : new HashMap<>());
    }
}
