# Azure OpenAI Chat

Spring AI `2.0.0-M5`부터는 Azure / Microsoft Foundry에 배포된 OpenAI 모델에 접근할 때 [OpenAI Chat](./openai-chat.md)을 사용해야 합니다.

## 커스텀 Microsoft Entra 자격 증명 {#_custom_microsoft_entra_credentials}

사용자 할당 관리 ID(user-assigned managed identity)와 같은 커스텀 Azure `TokenCredential`로 인증하려면 `AzureOpenAiCredentials`를 사용하세요:

```java
TokenCredential tokenCredential = new DefaultAzureCredentialBuilder()
    .managedIdentityClientId(clientId)
    .build();

OpenAiChatOptions options = OpenAiChatOptions.builder()
    .credential(AzureOpenAiCredentials.from(tokenCredential))
    .build();
```

Microsoft Entra 인증을 사용할 때는 애플리케이션 의존성에 `com.azure:azure-identity`를 추가하세요.