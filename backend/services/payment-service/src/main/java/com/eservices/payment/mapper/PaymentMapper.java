package com.eservices.payment.mapper;

import com.eservices.payment.domain.PaymentTransaction;
import com.eservices.payment.dto.PaymentTransactionDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface PaymentMapper {

    @Mapping(target = "status", expression = "java(txn.getStatus().name())")
    @Mapping(target = "amountMajor", expression = "java(txn.getAmountInMajorUnits())")
    PaymentTransactionDto toDto(PaymentTransaction txn);

    List<PaymentTransactionDto> toDtoList(List<PaymentTransaction> transactions);
}
