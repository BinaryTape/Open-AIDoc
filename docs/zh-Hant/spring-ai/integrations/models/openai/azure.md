# Azure 與 Microsoft Foundry

部署在 Azure / Microsoft Foundry 上的 OpenAI 模型是透過 OpenAI 模組進行存取。
沒有獨立的 Azure OpenAI 模組。
如果您要從已移除的 `spring-ai-azure-openai` 模組升級，請參閱 [`spring-ai-azure-openai` 模組移除](../../../upgrading/spring-ai-2-0.md#_spring_ai_azure_openai_module_removal)。

請依據您所需的模型類型前往相應的 OpenAI 頁面：

- [OpenAI Chat](./chat.md)
- [OpenAI Embeddings](./embeddings.md)
- [OpenAI Image Generation](./image.md)
- [OpenAI Transcription](./transcription.md)

## 自訂 Microsoft Entra 憑據 {#_custom_microsoft_entra_credentials}

使用 `AzureOpenAiCredentials` 搭配自訂的 Azure `TokenCredential` 進行驗證，例如使用者指派的受控識別 (user-assigned managed identity)：

```java
TokenCredential tokenCredential = new DefaultAzureCredentialBuilder()
    .managedIdentityClientId(clientId)
    .build();

OpenAiChatOptions options = OpenAiChatOptions.builder()
    .credential(AzureOpenAiCredentials.from(tokenCredential))
    .build();
```

使用 Microsoft Entra 身分驗證時，請將 `com.azure:azure-identity` 加入至應用程式相依性中。