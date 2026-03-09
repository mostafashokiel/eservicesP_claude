package com.eservices.metadata.application.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

@Data
public class CreateServiceAddonLinkRequest {
    @NotNull private UUID addonServiceId;
    private String linkType = "ADDON";
    private int displayOrder = 0;
    private boolean mandatory = false;
}
