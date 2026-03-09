package com.eservices.sdui.domain.model;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DocumentRequirement {
    private String documentCode;
    private String name;
    private boolean required;
    private String allowedMimeTypes;
    private long maxSizeBytes;
    private boolean ocrEnabled;
}
