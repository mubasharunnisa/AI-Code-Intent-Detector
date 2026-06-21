package com.intentdetector.dto;

import java.time.LocalDateTime;

public record IntentLogResponse(
    Long id,
    String username,
    String inputText,
    String predictedIntent,
    Double confidenceScore,
    LocalDateTime createdAt
) {}
