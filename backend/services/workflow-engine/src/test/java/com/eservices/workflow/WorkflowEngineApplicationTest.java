package com.eservices.workflow;

import com.eservices.workflow.infrastructure.adapter.CamundaEngineAdapter;
import com.eservices.workflow.infrastructure.messaging.CaseEventConsumer;
import com.eservices.workflow.infrastructure.messaging.PaymentEventConsumer;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.bean.MockBean;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class WorkflowEngineApplicationTest {

    @MockBean
    private CamundaEngineAdapter camundaEngineAdapter;

    @MockBean
    private KafkaTemplate<String, String> kafkaTemplate;

    @MockBean
    private CaseEventConsumer caseEventConsumer;

    @MockBean
    private PaymentEventConsumer paymentEventConsumer;

    @Test
    void contextLoads() {
        // Verifies the application context loads successfully
    }
}
