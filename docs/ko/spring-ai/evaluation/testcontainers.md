---
title: "Testcontainers"
---

# Testcontainers {#_title}

Spring AI는 Testcontainers를 통해 실행되는 모델 서비스 또는 벡터 저장소(vector store)로의 연결을 설정할 수 있도록 Spring Boot 자동 구성(auto-configuration)을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요:

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-spring-boot-testcontainers</artifactId>
   <scope>test</scope>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    testImplementation 'org.springframework.ai:spring-ai-spring-boot-testcontainers'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

## 서비스 연결 (Service Connections) {#_service_connections}

`spring-ai-spring-boot-testcontainers` 모듈에서는 다음과 같은 서비스 연결 팩토리를 제공합니다:

| 연결 세부 정보 (Connection Details) | 매칭 대상 (Matched on) |
| --- | --- |
| `AwsOpenSearchConnectionDetails` | `LocalStackContainer` 타입의 컨테이너 |
| `ChromaConnectionDetails` | `ChromaDBContainer` 타입의 컨테이너 |
| `McpSseClientConnectionDetails` | `DockerMcpGatewayContainer` 타입의 컨테이너 |
| `MilvusServiceClientConnectionDetails` | `MilvusContainer` 타입의 컨테이너 |
| `OllamaConnectionDetails` | `OllamaContainer` 타입의 컨테이너 |
| `OpenSearchConnectionDetails` | `OpenSearchContainer` 타입의 컨테이너 |
| `QdrantConnectionDetails` | `QdrantContainer` 타입의 컨테이너 |
| `TypesenseConnectionDetails` | `TypesenseContainer` 타입의 컨테이너 |
| `WeaviateConnectionDetails` | `WeaviateContainer` 타입의 컨테이너 |

더 많은 서비스 연결이 Spring Boot 모듈인 `spring-boot-testcontainers`를 통해 제공됩니다.
전체 목록은 [Testcontainers Service Connections](https://docs.spring.io/spring-boot/reference/testing/testcontainers.html#testing.testcontainers.service-connections) 문서 페이지를 참조하세요.