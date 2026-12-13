# Azure OpenAI Chat

自 Spring AI `2.0.0-M5` 起，应使用 [OpenAI Chat](./openai-chat.md) 访问部署在 Azure / Microsoft Foundry 上的 OpenAI 模型。

## 自定义 Microsoft Entra 凭据 {#_custom_microsoft_entra_credentials}

使用 `AzureOpenAiCredentials` 通过自定义 Azure `TokenCredential`（例如用户分配的托管标识）进行身份验证：

```java
TokenCredential tokenCredential = new DefaultAzureCredentialBuilder()
    .managedIdentityClientId(clientId)
    .build();

OpenAiChatOptions options = OpenAiChatOptions.builder()
    .credential(AzureOpenAiCredentials.from(tokenCredential))
    .build();
```

使用 Microsoft Entra 身份验证时，请将 `com.azure:azure-identity` 添加到应用程序依赖项中。