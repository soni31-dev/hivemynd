---
paths:
  - "**/*.java"
  - "**/pom.xml"
  - "**/build.gradle"
  - "**/build.gradle.kts"
---
# Java Coding Style

> This file extends [common/coding-style.md](../common/coding-style.md) with Java specific content.

## Modern Java Conventions

Target Java 17+ features. Use records, sealed classes, pattern matching, and text blocks where they improve clarity.

### Records for Data Classes

Use records for immutable data carriers instead of traditional POJOs.

```java
// WRONG: Verbose boilerplate POJO
public class User {
    private final String id;
    private final String email;

    public User(String id, String email) {
        this.id = id;
        this.email = email;
    }

    public String getId() { return id; }
    public String getEmail() { return email; }
    // plus equals, hashCode, toString...
}

// CORRECT: Record handles it all
public record User(String id, String email) {}
```

### Sealed Classes

Use sealed classes to define closed type hierarchies.

```java
public sealed interface Shape permits Circle, Rectangle, Triangle {
    double area();
}

public record Circle(double radius) implements Shape {
    public double area() { return Math.PI * radius * radius; }
}

public record Rectangle(double width, double height) implements Shape {
    public double area() { return width * height; }
}
```

### Pattern Matching

Use `instanceof` pattern matching and switch expressions.

```java
// WRONG: Cast after instanceof
if (shape instanceof Circle) {
    Circle c = (Circle) shape;
    return c.area();
}

// CORRECT: Pattern matching
if (shape instanceof Circle c) {
    return c.area();
}

// Switch expression with pattern matching
String describe(Shape shape) {
    return switch (shape) {
        case Circle c -> "Circle with radius " + c.radius();
        case Rectangle r -> "Rectangle " + r.width() + "x" + r.height();
        case Triangle t -> "Triangle with base " + t.base();
    };
}
```

## Streams and Optional

- Use streams for collection transformations; prefer clarity over chaining length
- Use `Optional` for return types that may be absent; never use `Optional` as a field or parameter type
- Never call `.get()` on Optional without `.isPresent()` check; prefer `.orElseThrow()` or `.orElse()`

```java
// Streams for transformation
List<String> emails = users.stream()
    .filter(User::isActive)
    .map(User::email)
    .sorted()
    .toList();

// Optional for nullable returns
public Optional<User> findById(String id) {
    return Optional.ofNullable(userMap.get(id));
}

// Consuming Optional
User user = userService.findById(id)
    .orElseThrow(() -> new NotFoundException("User not found: " + id));
```

## Naming Conventions

- Classes and interfaces: `PascalCase`
- Methods and variables: `camelCase`
- Constants: `SCREAMING_SNAKE_CASE`
- Packages: `all.lowercase.dotted`
- Avoid Hungarian notation and type prefixes (`IService`, `strName`)

## Immutability

- Prefer `final` fields and `List.of()` / `Map.of()` for unmodifiable collections
- Use records for value objects
- Return `Collections.unmodifiableList()` or `List.copyOf()` from accessors

```java
// WRONG: Mutable list exposed
public List<String> getTags() {
    return tags;
}

// CORRECT: Defensive copy
public List<String> getTags() {
    return List.copyOf(tags);
}
```

## Error Handling

- Use checked exceptions for recoverable conditions; unchecked for programming errors
- Never catch `Exception` or `Throwable` broadly; catch specific types
- Never swallow exceptions with empty catch blocks
- Use try-with-resources for all `AutoCloseable` resources

```java
// WRONG: Swallowed exception
try {
    processFile(path);
} catch (IOException e) {
    // silently ignored
}

// CORRECT: Handle or propagate
try {
    processFile(path);
} catch (IOException e) {
    log.error("Failed to process file: {}", path, e);
    throw new ProcessingException("File processing failed", e);
}
```

## Console Output

- No `System.out.println` in production code
- Use SLF4J with Logback or Log4j2 for logging
- Use parameterized logging to avoid string concatenation overhead
