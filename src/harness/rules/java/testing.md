---
paths:
  - "**/*.java"
  - "**/pom.xml"
  - "**/build.gradle"
  - "**/build.gradle.kts"
---
# Java Testing

> This file extends [common/testing.md](../common/testing.md) with Java specific content.

## JUnit 5

Use JUnit 5 (Jupiter) for all tests. Use descriptive `@DisplayName` annotations.

```java
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class UserServiceTest {

    @Test
    @DisplayName("findById returns user when exists")
    void findById_returnsUser_whenExists() {
        var repo = new InMemoryUserRepository();
        repo.save(new User("1", "alice@example.com"));
        var service = new UserService(repo);

        var user = service.findById("1");

        assertThat(user).isPresent();
        assertThat(user.get().email()).isEqualTo("alice@example.com");
    }

    @Test
    @DisplayName("create throws on duplicate email")
    void create_throws_onDuplicateEmail() {
        var repo = new InMemoryUserRepository();
        repo.save(new User("1", "alice@example.com"));
        var service = new UserService(repo);

        assertThatThrownBy(() -> service.create(new CreateUserRequest("Alice", "alice@example.com", 30)))
            .isInstanceOf(DuplicateEmailException.class);
    }
}
```

## Mockito

Use Mockito for mocking dependencies. Prefer constructor injection for testability.

```java
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private OrderRepository orderRepository;

    @InjectMocks
    private OrderService orderService;

    @Test
    @DisplayName("createOrder validates user exists")
    void createOrder_validatesUserExists() {
        when(userRepository.findById("user-1")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> orderService.create("user-1", new OrderRequest()))
            .isInstanceOf(NotFoundException.class)
            .hasMessageContaining("user-1");

        verify(orderRepository, never()).save(any());
    }
}
```

## Integration Tests with Spring Boot

```java
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class UserControllerIntegrationTest {

    @Autowired
    private TestRestTemplate restTemplate;

    @Test
    @DisplayName("POST /api/users creates user and returns 201")
    void createUser_returns201() {
        var request = new CreateUserRequest("Alice", "alice@example.com", 30);

        var response = restTemplate.postForEntity("/api/users", request, User.class);

        assertThat(response.getStatusCode().value()).isEqualTo(201);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().email()).isEqualTo("alice@example.com");
    }
}
```

## TestContainers

Use TestContainers for database integration tests with real PostgreSQL.

```java
@SpringBootTest
@Testcontainers
class UserRepositoryTest {

    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine")
        .withDatabaseName("testdb")
        .withUsername("test")
        .withPassword("test");

    @DynamicPropertySource
    static void configureProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
        registry.add("spring.datasource.username", postgres::getUsername);
        registry.add("spring.datasource.password", postgres::getPassword);
    }

    @Autowired
    private UserRepository userRepository;

    @Test
    @DisplayName("findByEmail returns user from real database")
    void findByEmail_returnsUser() {
        userRepository.save(new User("1", "alice@example.com"));

        var user = userRepository.findByEmail("alice@example.com");

        assertThat(user).isPresent();
    }
}
```

## Test Organization

- Unit tests: `src/test/java/` mirroring source package structure
- Integration tests: `src/test/java/` with `@SpringBootTest` or `@DataJpaTest`
- Use AssertJ for fluent assertions over JUnit's `assertEquals`
- Run all tests: `mvn test` or `gradle test`
- Run a single test class: `mvn test -Dtest=UserServiceTest`

## Agent Support

- **e2e-runner** - End-to-end testing specialist
