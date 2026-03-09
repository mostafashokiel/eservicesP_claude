package com.eservices.sdui.domain.model;

import lombok.*;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ComponentDescriptor {
    private ComponentType type;
    private String key;
    private String label;
    private String placeholder;
    private boolean required;
    private int displayOrder;
    private List<ValidatorDescriptor> validators;
    private List<OptionDescriptor> options;
    private ConditionDescriptor condition;
    private List<ComponentDescriptor> children;
}
