package com.healthcare.healthcare_system.dto.auth;

import jakarta.validation.constraints.NotBlank;

public class ForgotPasswordRequestDTO {

    @NotBlank(message = "Username or email is required")
    private String usernameOrEmail;

    public ForgotPasswordRequestDTO() {}

    public String getUsernameOrEmail() { return usernameOrEmail; }
    public void setUsernameOrEmail(String usernameOrEmail) { this.usernameOrEmail = usernameOrEmail; }
}
