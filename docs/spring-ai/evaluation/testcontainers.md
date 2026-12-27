---
title: "Testcontainers"
---

# Testcontainers {#_title}

Spring AI 提供了 Spring Boot 自动配置，用于与通过 Testcontainers 运行的模型服务或向量存储建立连接。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-spring-boot-testcontainers</artifactId>
   <scope>test</scope>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    testImplementation 'org.springframework.ai:spring-ai-spring-boot-testcontainers'
}
```

::: tip
请参阅[依赖管理](../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

## 服务连接 {#_service_connections}

`spring-ai-spring-boot-testcontainers` 模块中提供了以下服务连接工厂：

| 连接详情 | 匹配目标 |
| --- | --- |
| `AwsOpenSearchConnectionDetails` | `LocalStackContainer` 类型的容器 |
| `ChromaConnectionDetails` | `ChromaDBContainer` 类型的容器 |
| `McpSseClientConnectionDetails` | `DockerMcpGatewayContainer` 类型的容器 |
| `MilvusServiceClientConnectionDetails` | `MilvusContainer` 类型的容器 |
| `OllamaConnectionDetails` | `OllamaContainer` 类型的容器 |
| `OpenSearchConnectionDetails` | `OpenSearchContainer` 类型的容器 |
| `QdrantConnectionDetails` | `QdrantContainer` 类型的容器 |
| `TypesenseConnectionDetails` | `TypesenseContainer` 类型的容器 |
| `WeaviateConnectionDetails` | `WeaviateContainer` 类型的容器 |

Spring Boot 模块 `spring-boot-testcontainers` 还提供了更多服务连接。
如需查看完整列表，请参阅 [Testcontainers 服务连接](https://docs.spring.io/spring-boot/reference/testing/testcontainers.html#testing.testcontainers.service-connections)文档页面。