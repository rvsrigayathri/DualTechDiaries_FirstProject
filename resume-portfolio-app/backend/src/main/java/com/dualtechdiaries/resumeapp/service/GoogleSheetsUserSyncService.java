package com.dualtechdiaries.resumeapp.service;

import com.dualtechdiaries.resumeapp.model.User;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.KeyFactory;
import java.security.PrivateKey;
import java.security.Signature;
import java.security.spec.PKCS8EncodedKeySpec;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

/**
 * Records non-sensitive user registration / sign-in events into Google Sheets.
 * Supports either a bound Google Apps Script Web App URL (GOOGLE_SHEETS_WEBHOOK_URL)
 * or direct Google Sheets API v4 via Service Account JSON (GOOGLE_SHEETS_SERVICE_ACCOUNT_JSON).
 * Never blocks authentication flows if Sheets is not configured or temporarily unavailable.
 */
@Service
public class GoogleSheetsUserSyncService {

    private static final Logger log = LoggerFactory.getLogger(GoogleSheetsUserSyncService.class);
    private static final String SHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets";
    private static final String GOOGLE_TOKEN_URI = "https://oauth2.googleapis.com/token";
    private static final Duration HTTP_TIMEOUT = Duration.ofSeconds(10);

    private final String spreadsheetId;
    private final String sheetRange;
    private final String webhookUrl;
    private final String serviceAccountJson;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    private volatile String cachedAccessToken;
    private volatile Instant cachedTokenExpiry = Instant.EPOCH;

    @Autowired
    public GoogleSheetsUserSyncService(
            @Value("${app.google-sheets.spreadsheet-id:1Q4g66WL0xKMg_BzLzdu0TTa_ATNmzgIcj27_9Z4wzXc}") String spreadsheetId,
            @Value("${app.google-sheets.range:Sheet1!A:F}") String sheetRange,
            @Value("${app.google-sheets.webhook-url:}") String webhookUrl,
            @Value("${app.google-sheets.service-account-json:}") String serviceAccountJson) {
        this(
                spreadsheetId,
                sheetRange,
                webhookUrl,
                serviceAccountJson,
                new ObjectMapper(),
                HttpClient.newBuilder()
                        .followRedirects(HttpClient.Redirect.NORMAL)
                        .connectTimeout(HTTP_TIMEOUT)
                        .build()
        );
    }

    GoogleSheetsUserSyncService(
            String spreadsheetId,
            String sheetRange,
            String webhookUrl,
            String serviceAccountJson,
            ObjectMapper objectMapper,
            HttpClient httpClient) {
        this.spreadsheetId = spreadsheetId != null ? spreadsheetId.trim() : "";
        this.sheetRange = (sheetRange != null && !sheetRange.isBlank()) ? sheetRange.trim() : "Sheet1!A:F";
        this.webhookUrl = webhookUrl != null ? webhookUrl.trim() : "";
        this.serviceAccountJson = serviceAccountJson != null ? serviceAccountJson.trim() : "";
        this.objectMapper = objectMapper;
        this.httpClient = httpClient;
    }

    public boolean isConfigured() {
        return !webhookUrl.isEmpty() || (!spreadsheetId.isEmpty() && !serviceAccountJson.isEmpty());
    }

    public void syncUserEventAsync(User user, String eventType) {
        if (user == null || !isConfigured()) {
            return;
        }
        CompletableFuture.runAsync(() -> syncUserEvent(user, eventType));
    }

    public boolean syncUserEvent(User user, String eventType) {
        if (user == null || !isConfigured()) {
            return false;
        }
        String timestamp = DateTimeFormatter.ISO_INSTANT.format(Instant.now().atOffset(ZoneOffset.UTC));
        try {
            if (!serviceAccountJson.isEmpty() && !spreadsheetId.isEmpty()) {
                return appendViaSheetsApi(user, eventType, timestamp);
            }
            if (!webhookUrl.isEmpty()) {
                return postViaAppsScriptWebhook(user, eventType, timestamp);
            }
            return false;
        } catch (Exception ex) {
            log.warn("Google Sheets user sync skipped after error: {}", ex.getMessage());
            return false;
        }
    }

    Map<String, Object> buildWebhookPayload(User user, String eventType, String timestamp) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("spreadsheetId", spreadsheetId);
        payload.put("userId", user.getId() != null ? user.getId() : "");
        payload.put("fullName", safeStr(user.getFullName()));
        payload.put("email", safeStr(user.getEmail()));
        payload.put("authProvider", safeStr(user.getAuthProvider(), "LOCAL"));
        payload.put("event", safeStr(eventType, "LOGIN"));
        payload.put("timestamp", timestamp);
        return payload;
    }

    List<Object> buildRowValues(User user, String eventType, String timestamp) {
        return List.of(
                user.getId() != null ? String.valueOf(user.getId()) : "",
                safeStr(user.getFullName()),
                safeStr(user.getEmail()),
                safeStr(user.getAuthProvider(), "LOCAL"),
                safeStr(eventType, "LOGIN"),
                timestamp
        );
    }

    private boolean postViaAppsScriptWebhook(User user, String eventType, String timestamp) throws Exception {
        String body = objectMapper.writeValueAsString(buildWebhookPayload(user, eventType, timestamp));
        HttpRequest req = HttpRequest.newBuilder()
                .uri(URI.create(webhookUrl))
                .timeout(HTTP_TIMEOUT)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();

        HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
        if (resp.statusCode() >= 200 && resp.statusCode() < 300) {
            return true;
        }
        log.warn("Google Sheets webhook responded with HTTP {}", resp.statusCode());
        return false;
    }

    private boolean appendViaSheetsApi(User user, String eventType, String timestamp) throws Exception {
        String accessToken = getOrRefreshAccessToken();
        if (accessToken == null || accessToken.isEmpty()) {
            return false;
        }

        String encodedRange = URLEncoder.encode(sheetRange, StandardCharsets.UTF_8).replace("+", "%20");
        String url = "https://sheets.googleapis.com/v4/spreadsheets/" + spreadsheetId
                + "/values/" + encodedRange + ":append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS";

        Map<String, Object> bodyMap = Map.of("values", List.of(buildRowValues(user, eventType, timestamp)));
        String body = objectMapper.writeValueAsString(bodyMap);

        HttpRequest req = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .timeout(HTTP_TIMEOUT)
                .header("Authorization", "Bearer " + accessToken)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();

        HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
        if (resp.statusCode() >= 200 && resp.statusCode() < 300) {
            return true;
        }
        log.warn("Google Sheets API append returned HTTP {}: {}", resp.statusCode(), resp.body());
        return false;
    }

    private synchronized String getOrRefreshAccessToken() throws Exception {
        if (cachedAccessToken != null && Instant.now().isBefore(cachedTokenExpiry.minusSeconds(60))) {
            return cachedAccessToken;
        }

        String rawJson = decodeServiceAccountJson(serviceAccountJson);
        JsonNode saNode = objectMapper.readTree(rawJson);
        String clientEmail = saNode.path("client_email").asText("");
        String privateKeyPem = saNode.path("private_key").asText("");
        if (clientEmail.isEmpty() || privateKeyPem.isEmpty()) {
            log.warn("Service account JSON is missing client_email or private_key.");
            return null;
        }

        String assertion = signServiceAccountJwt(clientEmail, privateKeyPem);
        String form = "grant_type=" + URLEncoder.encode("urn:ietf:params:oauth:grant-type:jwt-bearer", StandardCharsets.UTF_8)
                + "&assertion=" + URLEncoder.encode(assertion, StandardCharsets.UTF_8);

        HttpRequest tokenReq = HttpRequest.newBuilder()
                .uri(URI.create(GOOGLE_TOKEN_URI))
                .timeout(HTTP_TIMEOUT)
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(form))
                .build();

        HttpResponse<String> tokenResp = httpClient.send(tokenReq, HttpResponse.BodyHandlers.ofString());
        if (tokenResp.statusCode() < 200 || tokenResp.statusCode() >= 300) {
            log.warn("Google OAuth token exchange failed with HTTP {}", tokenResp.statusCode());
            return null;
        }

        JsonNode tokenJson = objectMapper.readTree(tokenResp.body());
        cachedAccessToken = tokenJson.path("access_token").asText(null);
        long expiresIn = tokenJson.path("expires_in").asLong(3600);
        cachedTokenExpiry = Instant.now().plusSeconds(expiresIn);
        return cachedAccessToken;
    }

    private String decodeServiceAccountJson(String input) {
        if (input.startsWith("{")) {
            return input;
        }
        byte[] decoded = Base64.getDecoder().decode(input);
        return new String(decoded, StandardCharsets.UTF_8);
    }

    private String signServiceAccountJwt(String clientEmail, String privateKeyPem) throws Exception {
        Instant now = Instant.now();
        String headerJson = objectMapper.writeValueAsString(Map.of("alg", "RS256", "typ", "JWT"));
        Map<String, Object> claims = new LinkedHashMap<>();
        claims.put("iss", clientEmail);
        claims.put("scope", SHEETS_SCOPE);
        claims.put("aud", GOOGLE_TOKEN_URI);
        claims.put("iat", now.getEpochSecond());
        claims.put("exp", now.plusSeconds(3600).getEpochSecond());
        String claimsJson = objectMapper.writeValueAsString(claims);

        Base64.Encoder urlEnc = Base64.getUrlEncoder().withoutPadding();
        String signingInput = urlEnc.encodeToString(headerJson.getBytes(StandardCharsets.UTF_8))
                + "." + urlEnc.encodeToString(claimsJson.getBytes(StandardCharsets.UTF_8));

        String pemCleaned = privateKeyPem
                .replace("-----BEGIN PRIVATE KEY-----", "")
                .replace("-----END PRIVATE KEY-----", "")
                .replaceAll("\\s+", "");
        byte[] pkcs8 = Base64.getDecoder().decode(pemCleaned);
        PrivateKey privateKey = KeyFactory.getInstance("RSA").generatePrivate(new PKCS8EncodedKeySpec(pkcs8));

        Signature sig = Signature.getInstance("SHA256withRSA");
        sig.initSign(privateKey);
        sig.update(signingInput.getBytes(StandardCharsets.UTF_8));
        String signatureB64 = urlEnc.encodeToString(sig.sign());

        return signingInput + "." + signatureB64;
    }

    private static String safeStr(String val) {
        return val != null ? val : "";
    }

    private static String safeStr(String val, String fallback) {
        return (val != null && !val.isBlank()) ? val : fallback;
    }
}
