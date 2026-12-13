# Azure OpenAI Chat

自 Spring AI `2.0.0-M5` 起，應使用 [OpenAI Chat](./openai-chat.md) 來存取部署在 Azure / Microsoft Foundry 上的 OpenAI 模型。

## 自訂 Microsoft Entra 憑據 {#_custom_microsoft_entra_credentials}

使用 `AzureOpenAiCredentials` 透過自訂的 Azure `TokenCredential` 進行驗證，例如使用者指派的受控識別 (user-assigned managed identity)：

```java
TokenCredential tokenCredential = new DefaultAzureCredentialBuilder()
    .managedIdentityClientId(clientId)
    .build();

OpenAiChatOptions options = OpenAiChatOptions.builder()
    .credential(AzureOpenAiCredentials.from(tokenCredential))
    .build();
```

使用 Microsoft Entra 驗證時，請將 `com.azure:azure-identity` 新增至應用程式的相依性中。