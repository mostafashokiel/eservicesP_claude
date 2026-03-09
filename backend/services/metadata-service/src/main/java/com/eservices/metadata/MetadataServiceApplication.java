package com.eservices.metadata;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication(scanBasePackages = {"com.eservices.metadata", "com.eservices.common"})
@EnableScheduling
@EntityScan(basePackages = {"com.eservices.metadata.domain.model", "com.eservices.common.outbox"})
@EnableJpaRepositories(basePackages = {"com.eservices.metadata.domain.repository", "com.eservices.common.outbox"})
public class MetadataServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(MetadataServiceApplication.class, args);
    }
}
