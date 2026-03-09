package com.eservices.sdui.infrastructure.client;

import com.eservices.sdui.infrastructure.client.dto.ServiceDefinitionResponse;
import lombok.Data;

@Data
public class ApiResponseWrapper {
    private boolean success;
    private ServiceDefinitionResponse data;
}
