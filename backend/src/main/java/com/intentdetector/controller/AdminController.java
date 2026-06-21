package com.intentdetector.controller;

import com.intentdetector.dto.IntentLogResponse;
import com.intentdetector.entity.IntentLog;
import com.intentdetector.repository.IntentLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired
    private IntentLogRepository intentLogRepository;

    @GetMapping("/logs")
    public ResponseEntity<List<IntentLogResponse>> getAllLogs() {
        List<IntentLog> logs = intentLogRepository.findAllLogsEagerly();
        
        List<IntentLogResponse> responseList = logs.stream()
                .map(log -> new IntentLogResponse(
                        log.getId(),
                        log.getUser().getUsername(),
                        log.getInputText(),
                        log.getPredictedIntent(),
                        log.getConfidenceScore(),
                        log.getCreatedAt()
                ))
                .collect(Collectors.toList());

        return ResponseEntity.ok(responseList);
    }
}
