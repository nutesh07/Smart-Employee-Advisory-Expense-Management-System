package com.smart.app.controller.auth;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class GoogleSignInRequest {
    private String email;
    private String name;
    private String googleId;
    private String photoUrl;
}
