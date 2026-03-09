package com.eservices.iam;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = {
        "com.eservices.iam",
        "com.eservices.common"
})
@EntityScan(basePackages = "com.eservices.iam.domain.model")
@EnableJpaRepositories(basePackages = "com.eservices.iam.domain.repository")
public class IamServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(IamServiceApplication.class, args);
    }
}
