package com.eservices.sdui.infrastructure.client.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DocumentDefinitionResponse {
    private Long id;
    private String documentCode;
    private String nameEn;
    private String nameAr;
    private boolean required;
    private String allowedMimeTypes;
    private long maxSizeBytes;
    private boolean ocrEnabled;
}
