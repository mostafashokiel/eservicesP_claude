package com.eservices.sdui.domain.model;

import lombok.*;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FormDescriptor {
    private String serviceCode;
    private String serviceName;
    private String locale;
    private int version;
    private List<ComponentDescriptor> components;
    private List<DocumentRequirement> documents;
    private List<FeeItem> fees;
}
