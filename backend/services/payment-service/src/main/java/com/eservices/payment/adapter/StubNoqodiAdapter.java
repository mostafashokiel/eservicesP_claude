package com.eservices.payment.adapter;

import com.eservices.payment.domain.PaymentTransaction;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Slf4j
@Component
public class StubNoqodiAdapter implements NoqodiAdapter {

    @Override
    public InitiateResult initiate(PaymentTransaction transaction) {
        log.info("[STUB NOQODI] Initiating payment: ref={}, amount={} {}",
                transaction.getReferenceNumber(), transaction.getAmountFils(), transaction.getCurrency());

        String gatewayTxnId = "NOQ-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase();
        String redirectUrl = "https://stub-noqodi.com/pay/" + gatewayTxnId;

        return InitiateResult.builder()
                .success(true)
                .gatewayTransactionId(gatewayTxnId)
                .redirectUrl(redirectUrl)
                .build();
    }

    @Override
    public StatusResult queryStatus(String gatewayTransactionId) {
        log.info("[STUB NOQODI] Querying status for: {}", gatewayTransactionId);
        return StatusResult.builder()
                .status("COMPLETED")
                .gatewayTransactionId(gatewayTransactionId)
                .paymentMethod("CREDIT_CARD")
                .responseMessage("Payment successful (stub)")
                .build();
    }
}
