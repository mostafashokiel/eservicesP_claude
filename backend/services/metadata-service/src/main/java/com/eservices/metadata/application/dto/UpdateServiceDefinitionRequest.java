package com.eservices.metadata.application.dto;

import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateServiceDefinitionRequest {

    @Size(max = 200, message = "English name must not exceed 200 characters")
    private String nameEn;

    @Size(max = 200, message = "Arabic name must not exceed 200 characters")
    private String nameAr;

    private String descriptionEn;

    private String descriptionAr;

    @Size(max = 100, message = "Category must not exceed 100 characters")
    private String category;
}
