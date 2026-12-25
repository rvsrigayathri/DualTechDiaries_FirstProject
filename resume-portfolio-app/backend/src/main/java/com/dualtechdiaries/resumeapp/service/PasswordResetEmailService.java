package com.dualtechdiaries.resumeapp.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

/**
 * Dispatches password recovery emails when SMTP is configured.
 * Never logs raw reset tokens or credentials.
 */
@Service
public class PasswordResetEmailService {

    private static final Logger log = LoggerFactory.getLogger(PasswordResetEmailService.class);

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final String mailHost;
    private final String fromAddress;
    private final String frontendUrl;
    private final long ttlMinutes;

    public PasswordResetEmailService(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            @Value("${spring.mail.host:}") String mailHost,
            @Value("${app.mail.from:noreply@resumecraft.local}") String fromAddress,
            @Value("${app.frontend-url:https://frontend-rose-pi-53.vercel.app}") String frontendUrl,
            @Value("${app.password-reset.ttl-minutes:30}") long ttlMinutes) {
        this.mailSenderProvider = mailSenderProvider;
        this.mailHost = mailHost != null ? mailHost.trim() : "";
        this.fromAddress = fromAddress;
        this.frontendUrl = frontendUrl != null ? frontendUrl.replaceAll("/+$", "") : "";
        this.ttlMinutes = ttlMinutes;
    }

    public boolean sendPasswordResetEmail(String recipientEmail, String recipientName, String rawToken) {
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null || mailHost.isEmpty()) {
            log.warn("SMTP host is not configured; skipping password reset email dispatch.");
            return false;
        }

        String encodedToken = URLEncoder.encode(rawToken, StandardCharsets.UTF_8);
        String resetUrl = frontendUrl + "/#/forgot-password?token=" + encodedToken;
        String safeName = (recipientName != null && !recipientName.isBlank()) ? recipientName.trim() : "User";

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromAddress);
        message.setTo(recipientEmail);
        message.setSubject("ResumeCraft — Reset Your Password");
        message.setText(
                "Hello " + safeName + ",\n\n"
                + "We received a request to reset your ResumeCraft password.\n\n"
                + "Open the link below to set a new password (valid for " + ttlMinutes + " minutes):\n"
                + resetUrl + "\n\n"
                + "Or enter this reset token on the recovery screen:\n"
                + rawToken + "\n\n"
                + "If you did not request this change, you can safely ignore this email.\n\n"
                + "— DualTechDiaries · ResumeCraft"
        );

        try {
            mailSender.send(message);
            return true;
        } catch (MailException ex) {
            log.error("Failed to dispatch password reset email: {}", ex.getMessage());
            return false;
        }
    }
}
