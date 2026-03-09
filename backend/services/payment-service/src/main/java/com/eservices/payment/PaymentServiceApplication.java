package com.eservices.payment;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication(scanBasePackages = {
        "com.eservices.payment",
        "com.eservices.common"
})
@EntityScan(basePackages = {"com.eservices.payment.domain", "com.eservices.common.outbox"})
@EnableJpaRepositories(basePackages = {"com.eservices.payment.repository", "com.eservices.common.outbox"})
@EnableScheduling
public class PaymentServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(PaymentServiceApplication.class, args);
    }
}
