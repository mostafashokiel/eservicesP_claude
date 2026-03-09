package com.eservices.sdui.domain.model;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OptionDescriptor {
    private String value;
    private String labelEn;
    private String labelAr;
}
