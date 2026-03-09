package com.eservices.iam.api;

import com.eservices.common.api.ApiResponse;
import com.eservices.iam.application.dto.AuthorizeRequest;
import com.eservices.iam.application.dto.AuthorizeResponse;
import com.eservices.iam.application.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/iam")
@RequiredArgsConstructor
public class AuthorizationController {

    private final UserService userService;

    @PostMapping("/authorize")
    public ResponseEntity<ApiResponse<AuthorizeResponse>> authorize(@Valid @RequestBody AuthorizeRequest request) {
        AuthorizeResponse response = userService.authorize(request);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }
}
