# 프로젝트 설정

이 페이지에서는 아티팩트 저장소, Spring AI BOM 및 사용하는 컴포넌트의 모듈을 포함하여 Maven 또는 Gradle 빌드에 Spring AI를 추가하는 방법을 설명합니다.

::: info
Spring AI 2.1.x는 Java 17 이상 및 Spring Boot 4.2.x를 필요로 합니다.
:::

## Spring Initializr {#spring-initializr}

[start.spring.io](https://start.spring.io/)로 이동하여 새 애플리케이션에서 사용할 AI 모델과 벡터 저장소를 선택하세요.

## 아티팩트 저장소 {#artifact-repositories}

### 릴리스 - Maven Central 사용 {#_releases_use_maven_central}

Spring AI 아티팩트는 Maven Central에서 사용할 수 있습니다.
추가적인 저장소 설정은 필요하지 않습니다.
빌드 파일에 Maven Central이 활성화되어 있는지만 확인하세요.

::: code-group

```xml [Maven]
<!-- Maven Central은 Maven 빌드에 기본적으로 포함되어 있습니다.
     보통 명시적으로 설정할 필요는 없지만,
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

### 스냅샷 - 스냅샷 저장소 추가 {#_snapshots_add_snapshot_repositories}

최신 개발 버전(예: `2.1.1-SNAPSHOT`)을 사용하려면 빌드 파일에 다음 스냅샷 저장소를 추가해야 합니다.

Maven 또는 Gradle 빌드 파일에 다음 저장소 정의를 추가하세요.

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

***참고:*** Spring AI 스냅샷과 함께 Maven을 사용할 때는 Maven 미러(mirror) 설정에 주의하세요.
`settings.xml`에 다음과 같이 미러를 설정한 경우:

```xml
<mirror>
    <id>my-mirror</id>
    <mirrorOf>*</mirrorOf>
    <url>https://my-company-repository.com/maven</url>
</mirror>
```

와일드카드 `*`는 모든 저장소 요청을 설정한 미러로 리디렉션하므로 Spring 스냅샷 저장소에 대한 접근이 차단됩니다.
이를 해결하려면 Spring 저장소를 제외하도록 `mirrorOf` 설정을 수정하세요.

```xml
<mirror>
    <id>my-mirror</id>
    <mirrorOf>*,!spring-snapshots,!central-portal-snapshots</mirrorOf>
    <url>https://my-company-repository.com/maven</url>
</mirror>
```

이 설정을 사용하면 다른 의존성에 대해서는 기존 미러를 계속 사용하면서도, Maven이 Spring 스냅샷 저장소에 직접 접근할 수 있습니다.

## 의존성 관리 {#dependency-management}

Spring AI BOM(Bill of Materials)은 특정 버전의 Spring AI에서 사용하는 모든 의존성의 권장 버전을 선언합니다.
이는 BOM 전용 버전이며 의존성 관리만을 포함하고, 플러그인 선언이나 Spring 또는 Spring Boot에 대한 직접적인 참조는 포함하지 않습니다.
Spring Boot 부모 POM을 사용하거나, Spring Boot의 BOM(`spring-boot-dependencies`)을 사용하여 Spring Boot 버전을 관리할 수 있습니다.

프로젝트에 BOM을 추가하세요.

**Maven**

```xml
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.springframework.ai</groupId>
            <artifactId>spring-ai-bom</artifactId>
            <version>2.1.0</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>
```

**Gradle**

```groovy
dependencies {
  implementation platform("org.springframework.ai:spring-ai-bom:2.1.0")
  // 아래 항목을 사용하고자 하는 특정 모듈 의존성(예: spring-ai-openai)이나 스타터 모듈(예: spring-ai-starter-model-openai)로 교체하세요.
  implementation 'org.springframework.ai:spring-ai-openai'
}
```

Gradle 사용자는 Maven BOM을 활용한 의존성 제약 조건 선언 기능을 지원하는 Gradle의 네이티브 기능을 통해 Spring AI BOM을 사용할 수도 있습니다.
이는 Gradle 빌드 스크립트의 `dependencies` 섹션에 'platform' 의존성 핸들러 메서드를 추가하여 구현합니다.

## 특정 컴포넌트의 의존성 추가 {#add-dependencies}

[모듈 및 스타터](../reference/modules.md)에서는 Spring AI가 배포하는 모든 모듈과 Spring Boot 스타터 목록을 제공합니다.
각 통합 페이지에는 필요한 스타터 또는 모듈이 안내되어 있습니다.

- [모델 제공자](../integrations/models/index.md)
- [벡터 저장소](../integrations/vector-stores/index.md)
- [세션 및 메모리 저장소](../integrations/stores/index.md)
- [문서 리더](../integrations/document-readers/index.md)
- [Model Context Protocol](../mcp/index.md)