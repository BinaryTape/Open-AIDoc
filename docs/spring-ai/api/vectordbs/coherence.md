# 访问原生客户端

## 访问原生客户端 {#_accessing_the_native_client}

Coherence Vector Store 实现通过 `getNativeClient()` 方法提供了对底层原生 Coherence 客户端（`Session`）的访问：

```java
CoherenceVectorStore vectorStore = context.getBean(CoherenceVectorStore.class);
Optional<Session> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Session session = nativeClient.get();
    // 使用原生客户端执行特定于 Coherence 的操作
}
```

原生客户端允许你访问可能未通过 `VectorStore` 接口公开的特定于 Coherence 的功能和操作。