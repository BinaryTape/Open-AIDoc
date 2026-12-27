---
title: "Docker Compose"
---

# Docker Compose {#_title}

Spring AI는 Docker Compose를 통해 실행 중인 모델 서비스 또는 벡터 저장소(Vector Store)와의 연결을 설정하기 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요:

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-spring-boot-docker-compose</artifactId>
   <scope>runtime</scope>
   <optional>true</optional>
</dependency>
```

또는 Gradle의 `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    developmentOnly 'org.springframework.ai:spring-ai-spring-boot-docker-compose'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리(Dependency Management)](../get-started/project-setup.md#dependency-management) 섹션을 참고하세요.
:::

## 서비스 연결(Service Connections) {#_service_connections}

`spring-ai-spring-boot-docker-compose` 모듈에서는 다음과 같은 서비스 연결 팩토리(Service connection factory)를 제공합니다:

<table>
<tbody>
<tr>
<td>

연결 정보 (Connection Details)

</td>
<td>

매칭 조건 (Matched on)

</td>
</tr>
<tr>
<td>

`AwsOpenSearchConnectionDetails`

</td>
<td>

이름이 `localstack/localstack`인 컨테이너

</td>
</tr>
<tr>
<td>

`ChromaConnectionDetails`

</td>
<td>

이름이 `chromadb/chroma`, `ghcr.io/chroma-core/chroma`인 컨테이너

</td>
</tr>
<tr>
<td>

`MilvusServiceClientConnectionDetails`

</td>
<td>

이름이 `milvusdb/milvus`인 컨테이너

</td>
</tr>
<tr>
<td>

`OllamaConnectionDetails`

</td>
<td>

이름이 `ollama/ollama`인 컨테이너

</td>
</tr>
<tr>
<td>

`OpenSearchConnectionDetails`

</td>
<td>

이름이 `opensearchproject/opensearch`인 컨테이너

</td>
</tr>
<tr>
<td>

`QdrantConnectionDetails`

</td>
<td>

이름이 `qdrant/qdrant`인 컨테이너

</td>
</tr>
<tr>
<td>

`TypesenseConnectionDetails`

</td>
<td>

이름이 `typesense/typesense`인 컨테이너

</td>
</tr>
<tr>
<td>

`WeaviateConnectionDetails`

</td>
<td>

이름이 `semitechnologies/weaviate`, `cr.weaviate.io/semitechnologies/weaviate`인 컨테이너

</td>
</tr>
<tr>
<td>

`McpSseClientConnectionDetails`

</td>
<td>

이름이 `docker/mcp-gateway`인 컨테이너

</td>
</tr>
</tbody>
</table>

그 외 더 많은 서비스 연결은 Spring Boot 모듈인 `spring-boot-docker-compose`에서 제공됩니다.
전체 목록은 [Docker Compose 지원(Docker Compose Support)](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.docker-compose) 문서 페이지를 참고하세요.