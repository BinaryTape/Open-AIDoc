# Azure 与 Microsoft Foundry

部署在 Azure / Microsoft Foundry 上的 OpenAI 模型通过 OpenAI 模块进行访问。
不存在单独的 Azure OpenAI 模块。
如果您是从已移除的 `spring-ai-azure-openai` 模块进行升级，请参阅 [`spring-ai-azure-openai` 模块移除](../../../upgrading/spring-ai-2-0.md#_spring_ai_azure_openai_module_removal)。

请根据您所需的模型类型访问对应的 OpenAI 页面：

- [OpenAI Chat](./chat.md)
- [OpenAI Embeddings](./embeddings.md)
- [OpenAI Image Generation](./image.md)
- [OpenAI Transcription](./transcription.md)

## 自定义 Microsoft Entra 凭据 {#_custom_microsoft_entra_credentials}

使用 `AzureOpenAiCredentials` 通过自定义的 Azure `TokenCredential` 进行身份验证，例如用户分配的托管标识 (user-assigned managed identity)：

```java
TokenCredential tokenCredential = new DefaultAzureCredentialBuilder()
    .managedIdentityClientId(clientId)
    .build();

OpenAiChatOptions options = OpenAiChatOptions.builder()
    .credential(AzureOpenAiCredentials.from(tokenCredential))
    .build();
```

使用 Microsoft Entra 身份验证时，请将 `com.azure:azure-identity` 添加到应用程序依赖项中。