# Azure および Microsoft Foundry

Azure / Microsoft Foundry にデプロイされた OpenAI モデルには、OpenAI モジュール経由でアクセスします。
独立した Azure OpenAI モジュールはありません。
削除された `spring-ai-azure-openai` モジュールからアップグレードする場合は、[`spring-ai-azure-openai` モジュールの削除](../../../upgrading/spring-ai-2-0.md#_spring_ai_azure_openai_module_removal) を参照してください。

必要なモデルタイプに応じて、各 OpenAI ページを参照してください。

- [OpenAI Chat](./chat.md)
- [OpenAI Embeddings](./embeddings.md)
- [OpenAI Image Generation](./image.md)
- [OpenAI Transcription](./transcription.md)

## カスタム Microsoft Entra 認証情報 {#_custom_microsoft_entra_credentials}

ユーザー割り当てマネージド ID などのカスタム Azure `TokenCredential` を使用して認証を行うには、`AzureOpenAiCredentials` を使用します。

```java
TokenCredential tokenCredential = new DefaultAzureCredentialBuilder()
    .managedIdentityClientId(clientId)
    .build();

OpenAiChatOptions options = OpenAiChatOptions.builder()
    .credential(AzureOpenAiCredentials.from(tokenCredential))
    .build();
```

Microsoft Entra 認証を使用する場合は、アプリケーションの依存関係に `com.azure:azure-identity` を追加してください。