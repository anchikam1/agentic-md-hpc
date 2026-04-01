class CircuitBreaker:
    def __init__(self, failure_threshold: int = 4):
        self.failure_threshold = failure_threshold
        self.failures = 0

    def record_success(self) -> None:
        self.failures = 0

    def record_failure(self) -> None:
        self.failures += 1

    def is_open(self) -> bool:
        return self.failures >= self.failure_threshold

