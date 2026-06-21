package com.intentdetector.dto;

import java.time.LocalDateTime;

public record IntentResponse(
    String predictedIntent,
    Double confidenceScore,
    String inputText,
    LocalDateTime createdAt
) {}
