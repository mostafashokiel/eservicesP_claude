package com.eservices.payment.adapter;

import com.eservices.payment.domain.PaymentTransaction;

public interface NoqodiAdapter {
    InitiateResult initiate(PaymentTransaction transaction);
    StatusResult queryStatus(String gatewayTransactionId);
}
