# 存取原生用戶端

## 存取原生用戶端 {#_accessing_the_native_client}

Coherence Vector Store 實作透過 `getNativeClient()` 方法提供了對底層原生 Coherence 用戶端 (`Session`) 的存取：

```java
CoherenceVectorStore vectorStore = context.getBean(CoherenceVectorStore.class);
Optional<Session> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Session session = nativeClient.get();
    // 使用原生用戶端進行 Coherence 特定的操作
}
```

原生用戶端讓你可以存取可能未透過 `VectorStore` 介面公開的 Coherence 特定功能與操作。