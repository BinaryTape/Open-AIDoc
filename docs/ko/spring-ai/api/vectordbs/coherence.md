# 네이티브 클라이언트 접근

## 네이티브 클라이언트 접근 {#_accessing_the_native_client}

Coherence Vector Store 구현체는 `getNativeClient()` 메서드를 통해 기본 네이티브 Coherence 클라이언트(`Session`)에 대한 접근을 제공합니다:

```java
CoherenceVectorStore vectorStore = context.getBean(CoherenceVectorStore.class);
Optional<Session> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Session session = nativeClient.get();
    // Coherence 전용 작업에 네이티브 클라이언트 사용
}
```

네이티브 클라이언트를 사용하면 `VectorStore` 인터페이스를 통해 노출되지 않는 Coherence 고유의 기능 및 작업에 접근할 수 있습니다.