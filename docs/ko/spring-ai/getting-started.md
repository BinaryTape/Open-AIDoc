---
title: "시작하기"
---

# 시작하기 {#_title}

이 섹션에서는 Spring AI를 시작하기 위한 출발점을 제공합니다.

필요에 따라 다음 각 섹션의 단계를 따르세요.

::: info
Spring AI 2.0.x는 Spring Boot 4.0.x 및 4.1.x를 지원합니다.
:::

## Spring Initializr {#spring-initializr}

[start.spring.io](https://start.spring.io/)로 이동하여 새 애플리케이션에서 사용할 AI 모델(AI Models)과 벡터 저장소(Vector Stores)를 선택하세요.

## 아티팩트 리포지토리 {#artifact-repositories}

### 릴리스 - Maven Central 사용 {#_releases_use_maven_central}

Spring AI 아티팩트는 Maven Central에서 제공됩니다.
추가적인 리포지토리 구성은 필요하지 않습니다. 빌드 파일에 Maven Central이 활성화되어 있는지 확인하기만 하면 됩니다.

::: code-group

```xml [Maven]
<!-- Maven Central은 Maven 빌드에 기본으로 포함되어 있습니다.
     일반적으로 명시적으로 구성할 필요는 없지만,
     명확성을 위해 여기에 표시되어 있습니다. -->
<repositories>
    <repository>
        <id>central</id>
        <url>https://repo.maven.apache.org/maven2</url>
    </repository>
</repositories>
```

```groovy [Gradle]
repositories {
    mavenCentral()
}
```

:::

### 스냅샷 - 스냅샷 리포지토리 추가 {#_snapshots_add_snapshot_repositories}

최신 개발 버전(예: `2.0.0-SNAPSHOT`)을 사용하려면 빌드 파일에 다음 스냅샷 리포지토리를 추가해야 합니다.

Maven 또는 Gradle 빌드 파일에 다음 리포지토리 정의를 추가하세요.

::: code-group

```xml [Maven]
<repositories>
  <repository>
    <id>spring-snapshots</id>
    <name>Spring Snapshots</name>
    <url>https://repo.spring.io/snapshot</url>
    <releases>
      <enabled>false</enabled>
    </releases>
  </repository>
  <repository>
    <name>Central Portal Snapshots</name>
    <id>central-portal-snapshots</id>
    <url>https://central.sonatype.com/repository/maven-snapshots/</url>
    <releases>
      <enabled>false</enabled>
    </releases>
    <snapshots>
      <enabled>true</enabled>
    </snapshots>
  </repository>
</repositories>
```

```groovy [Gradle]
repositories {
  mavenCentral()
  maven { url 'https://repo.spring.io/milestone' }
  maven { url 'https://repo.spring.io/snapshot' }
  maven {
    name = 'Central Portal Snapshots'
    url = 'https://central.sonatype.com/repository/maven-snapshots/'
  }
}
```

:::

***참고:*** Spring AI 스냅샷과 함께 Maven을 사용할 때는 Maven 미러(mirror) 구성에 주의하세요. `settings.xml`에 다음과 같이 미러를 구성한 경우:

```xml
<mirror>
    <id>my-mirror</id>
    <mirrorOf>*</mirrorOf>
    <url>https://my-company-repository.com/maven</url>
</mirror>
```

와일드카드 `*`는 모든 리포지토리 요청을 미러로 리디렉션하므로 Spring 스냅샷 리포지토리에 대한 접근이 차단됩니다. 이를 해결하려면 `mirrorOf` 구성을 수정하여 Spring 리포지토리를 제외하도록 설정하세요.

```xml
<mirror>
    <id>my-mirror</id>
    <mirrorOf>*,!spring-snapshots,!central-portal-snapshots</mirrorOf>
    <url>https://my-company-repository.com/maven</url>
</mirror>
```

이 구성을 사용하면 다른 의존성에 대해서는 미러를 계속 사용하면서도 Maven이 Spring 스냅샷 리포지토리에 직접 접근할 수 있습니다.

## 의존성 관리 {#dependency-management}

Spring AI BOM(Bill of Materials)은 지정된 Spring AI 릴리스에서 사용하는 모든 의존성의 권장 버전을 선언합니다.
이는 BOM 전용 버전이며 플러그인 선언이나 Spring 또는 Spring Boot에 대한 직접적인 참조 없이 의존성 관리 내용만 포함합니다.
Spring Boot 부모 POM을 사용하거나 Spring Boot의 BOM(`spring-boot-dependencies`)을 사용하여 Spring Boot 버전을 관리할 수 있습니다.

프로젝트에 BOM을 추가합니다.

**Maven**

```xml
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.springframework.ai</groupId>
            <artifactId>spring-ai-bom</artifactId>
            <version>2.0.0</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>
```

**Gradle**

```groovy
dependencies {
  implementation platform("org.springframework.ai:spring-ai-bom:2.0.0")
  // 사용할 특정 모듈 의존성(예: spring-ai-openai) 또는 스타터 모듈(예: spring-ai-starter-model-openai)로 아래 내용을 대체하세요.
  implementation 'org.springframework.ai:spring-ai-openai'
}
```

Gradle 사용자는 Maven BOM을 사용하여 의존성 제약 조건을 선언하는 Gradle 기본 지원(native support)을 활용하여 Spring AI BOM을 사용할 수도 있습니다. 이는 Gradle 빌드 스크립트의 `dependencies` 섹션에 'platform' 의존성 핸들러 메서드를 추가하여 구현됩니다.

## 특정 컴포넌트의 의존성 추가 {#add-dependencies}

문서의 다음 각 섹션에서는 프로젝트 빌드 시스템에 추가해야 하는 의존성을 보여줍니다.

- [채팅 모델 (Chat Models)](./api/chatmodel.md)
- [임베딩 모델 (Embeddings Models)](./api/embeddings.md)
- [이미지 생성 모델 (Image Generation Models)](./api/imageclient.md)
- [음성 텍스트 변환 모델 (Transcription Models)](./api/audio/transcriptions.md)
- [텍스트 음성 변환 (TTS) 모델 (Text-To-Speech Models)](./api/audio/speech.md)
- [벡터 데이터베이스 (Vector Databases)](./api/vectordbs.md)

## Spring AI 샘플 {#_spring_ai_samples}

Spring AI와 관련된 추가 리소스 및 샘플은 [이 페이지](https://github.com/spring-ai-community/awesome-spring-ai)를 참조하세요.