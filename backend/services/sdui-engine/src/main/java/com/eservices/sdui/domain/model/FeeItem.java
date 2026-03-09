package com.eservices.sdui.domain.model;

import lombok.*;
import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FeeItem {
    private String feeCode;
    private String name;
    private BigDecimal amount;
    private String currency;
    private boolean mandatory;
}
