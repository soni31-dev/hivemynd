---
paths:
  - "**/*.java"
  - "**/pom.xml"
  - "**/build.gradle"
  - "**/build.gradle.kts"
---
# Java Security

> This file extends [common/security.md](../common/security.md) with Java specific content.

## SQL Injection Prevention

- ALWAYS use parameterized queries or JPA named parameters
- NEVER concatenate user input into SQL strings
- Use Spring Data JPA query methods or `@Query` with parameters

```java
// WRONG: SQL injection via concatenation
String sql = "SELECT * FROM users WHERE email = '" + email + "'";
jdbcTemplate.query(sql, mapper);

// CORRECT: Parameterized query
String sql = "SELECT * FROM users WHERE email = ?";
jdbcTemplate.query(sql, mapper, email);

// CORRECT: JPA named parameter
@Query("SELECT u FROM User u WHERE u.email = :email")
Optional<User> findByEmail(@Param("email") String email);
```

## Spring Security

- Secure all endpoints by default; explicitly open public routes
- Use method-level security (`@PreAuthorize`) for fine-grained access control
- Enable CSRF protection for browser-facing endpoints
- Configure CORS with explicit allowed origins; never use `*` in production

```java
@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        return http
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/public/**", "/health").permitAll()
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .anyRequest().authenticated()
            )
            .csrf(csrf -> csrf.csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse()))
            .cors(cors -> cors.configurationSource(corsConfig()))
            .build();
    }
}
```

## Input Validation

- Use Bean Validation (`@Valid`, `@NotBlank`, `@Email`, `@Size`) on all request DTOs
- Validate at the controller boundary; never trust client data
- Sanitize HTML input to prevent XSS (use OWASP Java HTML Sanitizer)

```java
public record CreateUserRequest(
    @NotBlank @Size(max = 255) String name,
    @NotBlank @Email String email,
    @NotNull @Min(0) @Max(150) Integer age
) {}

@PostMapping
public ResponseEntity<User> createUser(@Valid @RequestBody CreateUserRequest request) {
    // request is already validated by the framework
    return ResponseEntity.ok(userService.create(request));
}
```

## Secret Management

```java
// NEVER: Hardcoded secrets
private static final String API_KEY = "sk-proj-xxxxx";

// ALWAYS: External configuration
@Value("${app.api-key}")
private String apiKey;
```

- Use Spring `@Value` or `@ConfigurationProperties` for secrets
- Store secrets in environment variables, Vault, or AWS Secrets Manager
- Never log secrets or include them in error messages
- Use `@ConfigurationProperties` with validation for complex config

## Dependency Auditing

- Run `mvn dependency-check:check` (OWASP Dependency-Check) or `gradle dependencyCheckAnalyze` in CI
- Update dependencies regularly; use Dependabot or Renovate
- Audit transitive dependencies for known CVEs

## Agent Support

- Use **security-reviewer** skill for comprehensive security audits
