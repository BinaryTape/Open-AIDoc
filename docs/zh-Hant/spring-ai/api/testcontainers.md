---
title: "Testcontainers"
---

# Testcontainers {#_title}

Spring AI 提供了 Spring Boot 自動配置，用於與透過 Testcontainers 執行的模型服務或向量儲存庫建立連線。若要啟用此功能，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-spring-boot-testcontainers</artifactId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 組建檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-spring-boot-testcontainers'
}
```

::: tip
請參閱[相依性管理](../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的組建檔案中。
:::

## 服務連線 {#_service_connections}

`spring-ai-spring-boot-testcontainers` 模組中提供了以下服務連線工廠：

| 連線詳細資料 | 匹配條件 |
| --- | --- |
| `AwsOpenSearchConnectionDetails` | `LocalStackContainer` 類型的容器 |
| `ChromaConnectionDetails` | `ChromaDBContainer` 類型的容器 |
| `McpSseClientConnectionDetails` | `DockerMcpGatewayContainer` 類型的容器 |
| `MilvusServiceClientConnectionDetails` | `MilvusContainer` 類型的容器 |
| `OllamaConnectionDetails` | `OllamaContainer` 類型的容器 |
| `OpenSearchConnectionDetails` | `OpenSearchContainer` 類型的容器 |
| `QdrantConnectionDetails` | `QdrantContainer` 類型的容器 |
| `TypesenseConnectionDetails` | `TypesenseContainer` 類型的容器 |
| `WeaviateConnectionDetails` | `WeaviateContainer` 類型的容器 |

Spring Boot 模組 `spring-boot-testcontainers` 還提供了更多服務連線。若要取得完整清單，請參閱 [Testcontainers Service Connections](https://docs.spring.io/spring-boot/reference/testing/testcontainers.html#testing.testcontainers.service-connections) 文件頁面。