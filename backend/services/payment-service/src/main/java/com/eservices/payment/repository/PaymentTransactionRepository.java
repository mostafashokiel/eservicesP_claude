package com.eservices.payment.repository;

import com.eservices.payment.domain.PaymentStatus;
import com.eservices.payment.domain.PaymentTransaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PaymentTransactionRepository extends JpaRepository<PaymentTransaction, UUID> {

    Optional<PaymentTransaction> findByReferenceNumber(String referenceNumber);

    Optional<PaymentTransaction> findByGatewayTransactionId(String gatewayTransactionId);

    Page<PaymentTransaction> findByCaseId(UUID caseId, Pageable pageable);

    Page<PaymentTransaction> findByStatus(PaymentStatus status, Pageable pageable);

    List<PaymentTransaction> findByStatusAndReconciledFalse(PaymentStatus status);

    @Query("SELECT MAX(p.referenceNumber) FROM PaymentTransaction p WHERE p.referenceNumber LIKE :prefix%")
    String findMaxReferenceNumberByPrefix(String prefix);
}
