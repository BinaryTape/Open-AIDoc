# Azure OpenAI Chat

Spring AI `2.0.0-M5` 以降、Azure / Microsoft Foundry にデプロイされた OpenAI モデルにアクセスするには [OpenAI Chat](./openai-chat.md) を使用してください。

## カスタム Microsoft Entra 資格情報 {#_custom_microsoft_entra_credentials}

ユーザー割り当てマネージド ID などのカスタム Azure `TokenCredential` を使用して認証するには、`AzureOpenAiCredentials` を使用します。

```java
TokenCredential tokenCredential = new DefaultAzureCredentialBuilder()
    .managedIdentityClientId(clientId)
    .build();

OpenAiChatOptions options = OpenAiChatOptions.builder()
    .credential(AzureOpenAiCredentials.from(tokenCredential))
    .build();
```

Microsoft Entra 認証を使用する場合は、アプリケーションの依存関係に `com.azure:azure-identity` を追加してください。