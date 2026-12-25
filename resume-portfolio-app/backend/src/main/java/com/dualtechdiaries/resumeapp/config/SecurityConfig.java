package com.dualtechdiaries.resumeapp.config;

import com.dualtechdiaries.resumeapp.security.JwtAuthenticationFilter;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

/**
 * Spring Security configuration for ResumeCraft.
 * Enforces stateless JWT authentication and role-based access.
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Value("${cors.allowed-origins:https://frontend-rose-pi-53.vercel.app,https://frontend-rvsrigayathris-projects.vercel.app}")
    private String allowedOrigins;

    @Value("${spring.h2.console.enabled:false}")
    private boolean h2ConsoleEnabled;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            // 1. CORS
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))

            // 2. CSRF disabled because we are using stateless JWT authentication with Bearer tokens
            .csrf(csrf -> csrf.disable())

            // 3. Stateless sessions
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

            // 4. Custom EntryPoint for unauthenticated requests: returns 401 JSON
            .exceptionHandling(exceptions -> exceptions
                .authenticationEntryPoint((request, response, authException) -> {
                    response.setContentType("application/json;charset=UTF-8");
                    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                    response.getWriter().write("""
                        {"status":"unauthorized","message":"Authentication required. Please provide a valid Bearer token."}
                    """);
                })
            )

            // 5. Authorize HTTP requests
            .authorizeHttpRequests(auth -> {
                // Allow pre-flight CORS OPTIONS requests
                auth.requestMatchers(HttpMethod.OPTIONS, "/**").permitAll();

                // Health endpoint
                auth.requestMatchers("/api/health", "/api/health/**").permitAll();

                // Public authentication endpoints
                auth.requestMatchers(
                    "/api/auth/register",
                    "/api/auth/login",
                    "/api/auth/google",
                    "/api/auth/google/config",
                    "/api/auth/forgot-password",
                    "/api/auth/reset-password"
                ).permitAll();
                auth.requestMatchers("/api/auth/me").authenticated();

                // H2 console permitted strictly when explicitly enabled (local dev only)
                if (h2ConsoleEnabled) {
                    auth.requestMatchers("/h2-console/**").permitAll();
                }

                // Public root / error
                auth.requestMatchers("/", "/error").permitAll();

                // All Resume APIs require authentication
                auth.requestMatchers("/api/resume/**").authenticated();

                // Any other request requires authentication
                auth.anyRequest().authenticated();
            })

            // 6. Strict frame protection in prod; allow sameOrigin only when dev H2 console is enabled
            .headers(headers -> headers.frameOptions(frame -> {
                if (h2ConsoleEnabled) {
                    frame.sameOrigin();
                } else {
                    frame.deny();
                }
            }))

            // 7. Add JWT filter before UsernamePasswordAuthenticationFilter
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        List<String> origins = Arrays.stream(allowedOrigins.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();

        configuration.setAllowedOrigins(origins);
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("Authorization", "Content-Type", "Accept", "Origin"));
        configuration.setExposedHeaders(List.of("Authorization"));
        configuration.setAllowCredentials(false);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
