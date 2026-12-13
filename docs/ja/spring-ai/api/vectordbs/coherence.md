# ネイティブクライアントへのアクセス

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

Coherence Vector Store の実装では、`getNativeClient()` メソッドを介して基底のネイティブ Coherence クライアント（`Session`）へのアクセスが提供されています。

```java
CoherenceVectorStore vectorStore = context.getBean(CoherenceVectorStore.class);
Optional<Session> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Session session = nativeClient.get();
    // Coherence固有の操作にネイティブクライアントを使用
}
```

ネイティブクライアントを使用することで、`VectorStore` インターフェースでは公開されていない可能性のある Coherence 固有の機能や操作にアクセスできます。