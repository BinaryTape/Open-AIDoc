# Azure 및 Microsoft Foundry

Azure / Microsoft Foundry에 배포된 OpenAI 모델은 OpenAI 모듈을 통해 액세스합니다.
별도의 Azure OpenAI 모듈은 없습니다.
제거된 `spring-ai-azure-openai` 모듈에서 업그레이드하는 경우, [`spring-ai-azure-openai` 모듈 제거](../../../upgrading/spring-ai-2-0.md#_spring_ai_azure_openai_module_removal)를 참조하세요.

필요한 모델 유형에 해당하는 OpenAI 페이지를 참조하세요:

- [OpenAI Chat](./chat.md)
- [OpenAI Embeddings](./embeddings.md)
- [OpenAI Image Generation](./image.md)
- [OpenAI Transcription](./transcription.md)

## 커스텀 Microsoft Entra 자격 증명 {#_custom_microsoft_entra_credentials}

사용자 할당 관리 ID(user-assigned managed identity)와 같은 커스텀 Azure `TokenCredential`을 사용하여 인증하려면 `AzureOpenAiCredentials`를 사용합니다:

```java
TokenCredential tokenCredential = new DefaultAzureCredentialBuilder()
    .managedIdentityClientId(clientId)
    .build();

OpenAiChatOptions options = OpenAiChatOptions.builder()
    .credential(AzureOpenAiCredentials.from(tokenCredential))
    .build();
```

Microsoft Entra 인증을 사용하는 경우 애플리케이션 의존성에 `com.azure:azure-identity`를 추가하세요.