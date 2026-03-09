package com.eservices.casemanagement;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication(scanBasePackages = {"com.eservices.casemanagement", "com.eservices.common"})
@EnableScheduling
@EntityScan(basePackages = {"com.eservices.casemanagement.domain.model", "com.eservices.common.outbox"})
@EnableJpaRepositories(basePackages = {"com.eservices.casemanagement.domain.repository", "com.eservices.common.outbox"})
public class CaseServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(CaseServiceApplication.class, args);
    }
}
