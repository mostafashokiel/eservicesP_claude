package com.eservices.payment.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UuidGenerator;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "payment_transaction")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class PaymentTransaction {
    @Id
    @UuidGenerator
    private UUID id;

    @Column(name = "case_id", nullable = false)
    private UUID caseId;

    @Column(name = "reference_number", nullable = false, unique = true)
    private String referenceNumber;

    @Column(name = "amount_fils", nullable = false)
    private long amountFils;

    @Builder.Default
    @Column(nullable = false)
    private String currency = "AED";

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private PaymentStatus status = PaymentStatus.INITIATED;

    @Column(name = "payment_method")
    private String paymentMethod;

    @Column(name = "gateway_provider", nullable = false)
    @Builder.Default
    private String gatewayProvider = "NOQODI";

    @Column(name = "gateway_transaction_id")
    private String gatewayTransactionId;

    @Column(name = "gateway_redirect_url")
    private String gatewayRedirectUrl;

    @Column(name = "gateway_response")
    private String gatewayResponse;

    @Column(name = "payer_name")
    private String payerName;

    @Column(name = "payer_email")
    private String payerEmail;

    @Column(name = "payer_phone")
    private String payerPhone;

    private String description;

    @Column(name = "initiated_at")
    @Builder.Default
    private Instant initiatedAt = Instant.now();

    @Column(name = "completed_at")
    private Instant completedAt;

    @Column(name = "failed_at")
    private Instant failedAt;

    @Column(name = "refunded_at")
    private Instant refundedAt;

    @Column(name = "callback_received_at")
    private Instant callbackReceivedAt;

    @Builder.Default
    private boolean reconciled = false;

    @Column(name = "reconciled_at")
    private Instant reconciledAt;

    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at")
    private Instant updatedAt;

    @Version
    private Long version;

    @PrePersist
    protected void onCreate() {
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public void complete(String gatewayTransactionId, String paymentMethod) {
        this.status = PaymentStatus.COMPLETED;
        this.gatewayTransactionId = gatewayTransactionId;
        this.paymentMethod = paymentMethod;
        this.completedAt = Instant.now();
    }

    public void fail(String reason) {
        this.status = PaymentStatus.FAILED;
        this.failedAt = Instant.now();
        this.gatewayResponse = reason;
    }

    public void markReconciled() {
        this.reconciled = true;
        this.reconciledAt = Instant.now();
    }

    public double getAmountInMajorUnits() {
        return amountFils / 100.0;
    }
}
