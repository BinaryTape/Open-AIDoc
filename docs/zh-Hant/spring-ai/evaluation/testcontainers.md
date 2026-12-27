---
title: "Testcontainers"
---

# Testcontainers {#_title}

Spring AI 提供了 Spring Boot 自動配置，用於與透過 Testcontainers 執行的模型服務或向量存放區（vector store）建立連線。
若要啟用此功能，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-spring-boot-testcontainers</artifactId>
   <scope>test</scope>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 建置檔案中：

```groovy
dependencies {
    testImplementation 'org.springframework.ai:spring-ai-spring-boot-testcontainers'
}
```

::: tip
請參閱[相依性管理](../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

## 服務連線 (Service Connections) {#_service_connections}

`spring-ai-spring-boot-testcontainers` 模組中提供了以下服務連線工廠：

| 連線詳細資訊 (Connection Details) | 匹配條件 |
| --- | --- |
| `AwsOpenSearchConnectionDetails` | 型別為 `LocalStackContainer` 的容器 |
| `ChromaConnectionDetails` | 型別為 `ChromaDBContainer` 的容器 |
| `McpSseClientConnectionDetails` | 型別為 `DockerMcpGatewayContainer` 的容器 |
| `MilvusServiceClientConnectionDetails` | 型別為 `MilvusContainer` 的容器 |
| `OllamaConnectionDetails` | 型別為 `OllamaContainer` 的容器 |
| `OpenSearchConnectionDetails` | 型別為 `OpenSearchContainer` 的容器 |
| `QdrantConnectionDetails` | 型別為 `QdrantContainer` 的容器 |
| `TypesenseConnectionDetails` | 型別為 `TypesenseContainer` 的容器 |
| `WeaviateConnectionDetails` | 型別為 `WeaviateContainer` 的容器 |

更多服務連線由 Spring Boot 模組 `spring-boot-testcontainers` 提供。
如需完整清單，請參閱 [Testcontainers 服務連線](https://docs.spring.io/spring-boot/reference/testing/testcontainers.html#testing.testcontainers.service-connections)文件頁面。