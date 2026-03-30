---
paths:
  - "**/*.cpp"
  - "**/*.hpp"
  - "**/*.h"
  - "**/*.cc"
  - "**/*.cxx"
  - "**/CMakeLists.txt"
---
# C++ Testing

> This file extends [common/testing.md](../common/testing.md) with C++ specific content.

## Google Test

Use Google Test (gtest) as the primary unit testing framework.

```cpp
#include <gtest/gtest.h>
#include "user_service.h"

TEST(UserServiceTest, FindByIdReturnsUserWhenExists) {
    InMemoryUserRepo repo;
    repo.add(User{"1", "alice@example.com"});
    UserService service(repo);

    auto user = service.find_by_id("1");

    ASSERT_TRUE(user.has_value());
    EXPECT_EQ(user->email, "alice@example.com");
}

TEST(UserServiceTest, FindByIdReturnsNulloptWhenMissing) {
    InMemoryUserRepo repo;
    UserService service(repo);

    auto user = service.find_by_id("nonexistent");

    EXPECT_FALSE(user.has_value());
}

// Test fixtures for shared setup
class DatabaseTest : public ::testing::Test {
protected:
    void SetUp() override {
        db_ = std::make_unique<TestDatabase>();
        db_->migrate();
    }

    void TearDown() override {
        db_->reset();
    }

    std::unique_ptr<TestDatabase> db_;
};

TEST_F(DatabaseTest, InsertAndRetrieve) {
    db_->insert(User{"1", "alice@example.com"});
    auto user = db_->find("1");
    ASSERT_TRUE(user.has_value());
}
```

## Catch2

Catch2 as an alternative with BDD-style sections.

```cpp
#include <catch2/catch_test_macros.hpp>
#include "calculator.h"

TEST_CASE("Calculator", "[math]") {
    Calculator calc;

    SECTION("addition") {
        REQUIRE(calc.add(2, 3) == 5);
        REQUIRE(calc.add(-1, 1) == 0);
    }

    SECTION("division") {
        REQUIRE(calc.divide(10, 2) == Approx(5.0));

        SECTION("by zero throws") {
            REQUIRE_THROWS_AS(calc.divide(1, 0), std::domain_error);
        }
    }
}
```

## Sanitizers

Enable sanitizers in test builds to catch memory errors and undefined behavior.

```cmake
# CMakeLists.txt
option(ENABLE_SANITIZERS "Enable ASan and UBSan" OFF)

if(ENABLE_SANITIZERS)
    add_compile_options(
        -fsanitize=address,undefined
        -fno-omit-frame-pointer
        -fno-sanitize-recover=all
    )
    add_link_options(-fsanitize=address,undefined)
endif()
```

Run tests with sanitizers in CI:

```bash
cmake -B build -DENABLE_SANITIZERS=ON -DCMAKE_BUILD_TYPE=Debug
cmake --build build
ctest --test-dir build --output-on-failure
```

## Fuzzing

Use libFuzzer or AFL++ for fuzz testing parsers and input handlers.

```cpp
// fuzz_target.cpp
#include <cstdint>
#include <cstddef>
#include "parser.h"

extern "C" int LLVMFuzzerTestOneInput(const uint8_t* data, size_t size) {
    std::string_view input(reinterpret_cast<const char*>(data), size);
    // Should never crash, regardless of input
    auto result = parse(input);
    return 0;
}
```

```cmake
# Build fuzz target
add_executable(fuzz_parser fuzz_target.cpp)
target_compile_options(fuzz_parser PRIVATE -fsanitize=fuzzer,address)
target_link_options(fuzz_parser PRIVATE -fsanitize=fuzzer,address)
```

## Benchmarking

Use Google Benchmark for performance measurement.

```cpp
#include <benchmark/benchmark.h>
#include "sort.h"

static void BM_Sort(benchmark::State& state) {
    std::vector<int> data(state.range(0));
    std::iota(data.begin(), data.end(), 0);
    std::reverse(data.begin(), data.end());

    for (auto _ : state) {
        auto copy = data;
        my_sort(copy);
        benchmark::DoNotOptimize(copy);
    }
    state.SetComplexityN(state.range(0));
}

BENCHMARK(BM_Sort)->Range(64, 1 << 20)->Complexity();
BENCHMARK_MAIN();
```

## Test Organization

- Unit tests: `tests/` directory or `test/` alongside source
- Integration tests: `tests/integration/`
- Fuzz targets: `fuzz/`
- Benchmarks: `benchmarks/`
- Use CTest for test discovery and execution
- Run all tests: `ctest --test-dir build --output-on-failure`
- Run a specific test: `ctest --test-dir build -R test_name`

## Agent Support

- **e2e-runner** - End-to-end testing specialist
