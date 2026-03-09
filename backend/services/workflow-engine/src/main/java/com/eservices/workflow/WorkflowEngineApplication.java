package com.eservices.workflow;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication(scanBasePackages = {"com.eservices.workflow", "com.eservices.common"})
@EnableScheduling
@EntityScan(basePackages = {"com.eservices.workflow.domain.model", "com.eservices.common.outbox"})
@EnableJpaRepositories(basePackages = {"com.eservices.workflow.domain.repository", "com.eservices.common.outbox"})
public class WorkflowEngineApplication {

    public static void main(String[] args) {
        SpringApplication.run(WorkflowEngineApplication.class, args);
    }
}
