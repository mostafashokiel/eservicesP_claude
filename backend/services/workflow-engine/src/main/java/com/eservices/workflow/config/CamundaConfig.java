package com.eservices.workflow.config;

import com.eservices.workflow.infrastructure.camunda.ProcessCompletionListener;
import com.eservices.workflow.infrastructure.camunda.TaskCreationListener;
import org.camunda.bpm.engine.impl.cfg.ProcessEngineConfigurationImpl;
import org.camunda.bpm.spring.boot.starter.configuration.CamundaProcessEngineConfiguration;
import org.springframework.context.annotation.Configuration;

@Configuration
public class CamundaConfig implements CamundaProcessEngineConfiguration {

    private final TaskCreationListener taskCreationListener;
    private final ProcessCompletionListener processCompletionListener;

    public CamundaConfig(TaskCreationListener taskCreationListener,
                         ProcessCompletionListener processCompletionListener) {
        this.taskCreationListener = taskCreationListener;
        this.processCompletionListener = processCompletionListener;
    }

    @Override
    public void preInit(ProcessEngineConfigurationImpl processEngineConfiguration) {
        processEngineConfiguration.setHistoryLevel(
                org.camunda.bpm.engine.impl.history.HistoryLevel.HISTORY_LEVEL_FULL);
        processEngineConfiguration.setJobExecutorActivate(true);
    }

    @Override
    public void postInit(ProcessEngineConfigurationImpl processEngineConfiguration) {
        // Additional post-initialization configuration can be added here
    }
}
