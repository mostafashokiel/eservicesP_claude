package com.eservices.sdui.domain.model;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ValidatorDescriptor {
    private ValidatorType type;
    private String value;
    private String message;

    public enum ValidatorType {
        REQUIRED, MIN_LENGTH, MAX_LENGTH, PATTERN, MIN, MAX
    }
}
