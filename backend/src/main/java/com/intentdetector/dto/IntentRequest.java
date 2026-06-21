package com.intentdetector.dto;

import jakarta.validation.constraints.NotBlank;

public record IntentRequest(
    @NotBlank(message = "Input text must not be blank")
    String inputText
) {}
