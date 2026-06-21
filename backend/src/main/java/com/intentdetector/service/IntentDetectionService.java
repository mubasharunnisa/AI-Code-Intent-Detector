package com.intentdetector.service;

import com.intentdetector.dto.IntentResponse;
import com.intentdetector.entity.IntentLog;
import com.intentdetector.entity.User;
import com.intentdetector.repository.IntentLogRepository;
import com.intentdetector.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.*;

/**
 * IntentDetectionService
 *
 * Primary:  Hugging Face Inference API (zero-shot-classification)
 * Fallback: Rule-based keyword classifier (runs when HF API is unavailable,
 *           rate-limited, or the API key is not configured)
 */
@Service
public class IntentDetectionService {

    private static final Logger log = LoggerFactory.getLogger(IntentDetectionService.class);

    @Autowired
    private IntentLogRepository intentLogRepository;

    @Autowired
    private UserRepository userRepository;

    // ── Hugging Face config injected from application.properties ─────────────
    @Value("${huggingface.api.token:}")
    private String hfApiToken;

    @Value("${huggingface.api.model:facebook/bart-large-mnli}")
    private String hfModel;

    /** HTTP timeout for HF calls (ms) */
    private static final int HF_TIMEOUT_MS = 8000;

    /** Candidate labels sent to the zero-shot classifier */
    private static final List<String> CANDIDATE_LABELS = List.of(
        "bug fix",
        "feature request",
        "code review",
        "documentation",
        "testing",
        "refactoring",
        "deployment",
        "code explanation",
        "optimization"
    );

    /** Maps HF label → internal intent key */
    private static final Map<String, String> LABEL_TO_INTENT = Map.of(
        "bug fix",         "BUG_FIX",
        "feature request", "FEATURE_REQUEST",
        "code review",     "CODE_REVIEW",
        "documentation",   "DOCUMENTATION",
        "testing",         "TESTING",
        "refactoring",     "REFACTORING",
        "deployment",      "DEPLOYMENT",
        "code explanation","CODE_EXPLANATION",
        "optimization",    "OPTIMIZATION"
    );

    // ── Rule-based keyword fallback ───────────────────────────────────────────
    private static final Map<String, String[]> KEYWORD_MAP = new LinkedHashMap<>();
    static {
        KEYWORD_MAP.put("BUG_FIX",          new String[]{"error","bug","exception","crash","fix","fail","broken","issue","resolve","debug","wrong","null pointer","stack trace","not working"});
        KEYWORD_MAP.put("CODE_GENERATION",  new String[]{"create","generate","build","write","make","boilerplate","produce","scaffold","construct","implement","new"});
        KEYWORD_MAP.put("CODE_EXPLANATION", new String[]{"explain","what does","how does","understand","clarify","describe","walk me through","what is","tell me about","meaning of"});
        KEYWORD_MAP.put("OPTIMIZATION",     new String[]{"optimize","performance","slow","speed","faster","efficient","reduce","improve performance","latency","throughput","memory"});
        KEYWORD_MAP.put("FEATURE_REQUEST",  new String[]{"add","feature","new feature","support","allow","enable","introduce","request","enhancement"});
        KEYWORD_MAP.put("CODE_REVIEW",      new String[]{"review","check","audit","verify","inspect","look at","feedback","critique","approve"});
        KEYWORD_MAP.put("DOCUMENTATION",    new String[]{"document","comment","docstring","readme","javadoc","write docs","jdoc","swagger","openapi"});
        KEYWORD_MAP.put("TESTING",          new String[]{"test","unit test","integration test","mock","assert","spec","coverage","qa"});
        KEYWORD_MAP.put("REFACTORING",      new String[]{"refactor","cleanup","restructure","clean","reorganize"});
        KEYWORD_MAP.put("DEPLOYMENT",       new String[]{"deploy","release","publish","launch","ci","cd","pipeline","kubernetes","docker","production","staging"});
    }

    // ── Public API ────────────────────────────────────────────────────────────

    @Transactional
    public IntentResponse detectAndLogIntent(String inputText, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));

        ClassificationResult result = classify(inputText);

        IntentLog intentLog = new IntentLog(user, inputText, result.intent(), result.confidence());
        intentLog = intentLogRepository.save(intentLog);

        return new IntentResponse(
                intentLog.getPredictedIntent(),
                intentLog.getConfidenceScore(),
                intentLog.getInputText(),
                intentLog.getCreatedAt()
        );
    }

    // ── Classification dispatcher ─────────────────────────────────────────────

    private ClassificationResult classify(String text) {
        if (text == null || text.isBlank()) {
            return new ClassificationResult("CODE_GENERATION", 0.5);
        }
        if (isHuggingFaceConfigured()) {
            try {
                ClassificationResult hfResult = callHuggingFaceApi(text);
                log.info("HF classification: {} ({:.2f})", hfResult.intent(), hfResult.confidence());
                return hfResult;
            } catch (Exception e) {
                log.warn("HF API unavailable ({}), falling back to rule-based.", e.getMessage());
            }
        }
        return ruleBasedClassify(text);
    }

    private boolean isHuggingFaceConfigured() {
        return hfApiToken != null && !hfApiToken.isBlank() && !hfApiToken.equals("your-hf-token-here");
    }

    // ── Hugging Face zero-shot classification ─────────────────────────────────

    @SuppressWarnings("unchecked")
    private ClassificationResult callHuggingFaceApi(String text) {
        String url = "https://api-inference.huggingface.co/models/" + hfModel;

        RestTemplate restTemplate = new RestTemplate();

        // Build request body
        Map<String, Object> body = new HashMap<>();
        body.put("inputs", text);
        body.put("parameters", Map.of("candidate_labels", CANDIDATE_LABELS));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(hfApiToken);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

        ResponseEntity<Map> response = restTemplate.exchange(url, HttpMethod.POST, entity, Map.class);

        if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
            throw new RuntimeException("Non-200 response from HF API: " + response.getStatusCode());
        }

        Map<String, Object> responseBody = response.getBody();

        // HF response: { "sequence": "...", "labels": [...], "scores": [...] }
        List<String> labels = (List<String>) responseBody.get("labels");
        List<Double> scores = (List<Double>) responseBody.get("scores");

        if (labels == null || scores == null || labels.isEmpty()) {
            throw new RuntimeException("Unexpected HF response structure");
        }

        // Highest-ranked label is first
        String topLabel     = labels.get(0).toLowerCase();
        double topScore     = scores.get(0);
        String intentKey    = LABEL_TO_INTENT.getOrDefault(topLabel, "CODE_GENERATION");

        return new ClassificationResult(intentKey, topScore);
    }

    // ── Rule-based fallback ───────────────────────────────────────────────────

    private ClassificationResult ruleBasedClassify(String text) {
        String lower = text.toLowerCase(Locale.ROOT);

        Map<String, Integer> counts = new LinkedHashMap<>();
        for (Map.Entry<String, String[]> entry : KEYWORD_MAP.entrySet()) {
            counts.put(entry.getKey(), countMatches(lower, entry.getValue()));
        }

        String bestIntent = "CODE_GENERATION";
        int    maxMatches = 0;
        int    total      = 0;

        for (Map.Entry<String, Integer> e : counts.entrySet()) {
            total += e.getValue();
            if (e.getValue() > maxMatches) {
                maxMatches = e.getValue();
                bestIntent = e.getKey();
            }
        }

        double confidence;
        if (maxMatches > 0) {
            double ratio = (double) maxMatches / Math.max(total, 1);
            confidence   = 0.70 + (ratio * 0.20) + Math.min(maxMatches - 1, 5) * 0.01;
            confidence   = Math.min(confidence, 0.93);
        } else {
            confidence = 0.50;
        }

        return new ClassificationResult(bestIntent, confidence);
    }

    private int countMatches(String text, String[] keywords) {
        int count = 0;
        for (String kw : keywords) {
            int i = 0;
            while ((i = text.indexOf(kw, i)) != -1) { count++; i += kw.length(); }
        }
        return count;
    }

    private record ClassificationResult(String intent, double confidence) {}
}
