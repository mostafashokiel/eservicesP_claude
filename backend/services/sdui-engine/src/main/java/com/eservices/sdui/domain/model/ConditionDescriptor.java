package com.eservices.sdui.domain.model;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConditionDescriptor {
    private String field;
    private ConditionOperator operator;
    private Object value;

    public enum ConditionOperator {
        EQUALS, NOT_EQUALS, IN, NOT_IN, IS_EMPTY, IS_NOT_EMPTY
    }
}
