package com.intentdetector.controller;

import com.intentdetector.dto.IntentRequest;
import com.intentdetector.dto.IntentResponse;
import com.intentdetector.entity.IntentLog;
import com.intentdetector.repository.IntentLogRepository;
import com.intentdetector.repository.UserRepository;
import com.intentdetector.service.IntentDetectionService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class IntentController {

    @Autowired
    private IntentDetectionService intentDetectionService;

    @Autowired
    private IntentLogRepository intentLogRepository;

    @Autowired
    private UserRepository userRepository;

    /**
     * POST /api/intent/detect
     * Detect intent of the given input text and persist the log.
     */
    @PostMapping("/intent/detect")
    public ResponseEntity<IntentResponse> detectIntent(@Valid @RequestBody IntentRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        IntentResponse response = intentDetectionService.detectAndLogIntent(request.inputText(), username);
        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/history
     * Returns the current authenticated user's detection logs, newest first.
     */
    @GetMapping("/history")
    public ResponseEntity<List<IntentLogSummary>> getUserHistory() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();

        List<IntentLogSummary> history = userRepository.findByUsername(username)
                .map(user -> intentLogRepository.findByUserOrderByCreatedAtDesc(user)
                        .stream()
                        .map(log -> new IntentLogSummary(
                                log.getId(),
                                log.getInputText(),
                                log.getPredictedIntent(),
                                log.getConfidenceScore(),
                                log.getCreatedAt() != null ? log.getCreatedAt().toString() : null
                        ))
                        .toList()
                )
                .orElse(List.of());

        return ResponseEntity.ok(history);
    }

    // ── Projection record (keeps response minimal) ───────────────────────────
    public record IntentLogSummary(
            Long   id,
            String inputText,
            String predictedIntent,
            double confidenceScore,
            String createdAt
    ) {}
}
