package com.eservices.events.payment;

import com.eservices.events.BaseEvent;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class PaymentCompletedEvent extends BaseEvent {
    private UUID paymentId;
    private UUID caseId;
    private BigDecimal amount;
    private String currency;
    private String gatewayTransactionId;
}
