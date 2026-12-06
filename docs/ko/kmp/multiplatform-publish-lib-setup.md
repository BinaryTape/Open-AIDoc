[//]: # (title: 멀티플랫폼 라이브러리 게시 설정)

멀티플랫폼 라이브러리를 다양한 위치에 게시하도록 설정할 수 있습니다:

* [로컬 Maven 저장소](#publishing-to-a-local-maven-repository)
* Maven Central 저장소. 계정 자격 증명 설정, 라이브러리 메타데이터 맞춤 설정, 게시 플러그인 구성 방법은 [튜토리얼](multiplatform-publish-libraries-to-maven.md)에서 확인할 수 있습니다.
* GitHub 저장소. 자세한 내용은 [GitHub Packages](https://docs.github.com/en/packages)에 대한 GitHub 문서를 참조하세요.

## 로컬 Maven 저장소에 게시하기 {id="publishing-to-a-local-maven-repository"}

`maven-publish` Gradle 플러그인을 사용하여 멀티플랫폼 라이브러리를 로컬 Maven 저장소에 게시할 수 있습니다:

1. `shared/build.gradle.kts` 파일에 [`maven-publish` Gradle 플러그인](https://docs.gradle.org/current/userguide/publishing_maven.html)을 추가합니다.
2. 라이브러리의 그룹과 버전, 그리고 라이브러리가 게시될 [저장소](https://docs.gradle.org/current/userguide/publishing_maven.html#publishing_maven:repositories)를 지정합니다:

   ```kotlin
   plugins {
       // ...
       id("maven-publish")
   }

   group = "com.example"
   version = "1.0"

   publishing {
       repositories {
           maven {
               //...
           }
       }
   }
   ```

`maven-publish`와 함께 사용하면, Kotlin 플러그인은 [게시를 구성하기 위한 추가 단계](#publish-an-android-library)가 필요한 Android 타깃을 제외하고, 현재 호스트에서 빌드할 수 있는 각 타깃에 대한 게시물을 자동으로 생성합니다.

## 게시 구조 {id="structure-of-publications"}

Kotlin Multiplatform 라이브러리의 게시는 각 특정 타깃에 해당하는 여러 개의 Maven 게시물로 구성됩니다.
또한 라이브러리 전체를 대표하는 포괄적인(umbrella) _루트_ 게시물인 `kotlinMultiplatform`도 함께 게시됩니다.

공통 소스 세트(common source set)에 [의존성](multiplatform-add-dependencies.md)으로 추가되면, 루트 게시는 플랫폼별 적절한 아티팩트로 자동 확인(resolve)됩니다.

### 타깃별 게시 및 루트 게시 {id="target-specific-and-root-publications"}

Kotlin Multiplatform Gradle 플러그인은 각 타깃에 대해 개별 게시물을 구성합니다.
다음 프로젝트 구성을 살펴보겠습니다:

```kotlin
// projectName = "lib"
group = "test"
version = "1.0"

kotlin {
    jvm()
    iosArm64()
}
```

이 설정은 다음과 같은 Maven 게시물을 생성합니다:

**타깃별 게시물**

* `jvm` 타깃: `test:lib-jvm:1.0`
* `iosArm64` 타깃: `test:lib-iosarm64:1.0`

각 타깃별 게시는 독립적입니다. 예를 들어, `publishJvmPublicationTo<MavenRepositoryName>`을 실행하면 JVM 모듈만 게시되고 다른 모듈은 게시되지 않은 상태로 남습니다.

**루트 게시물**

`kotlinMultiplatform` 루트 게시물: `test:lib:1.0`.

루트 게시는 모든 타깃별 게시물을 참조하는 진입점 역할을 합니다.
메타데이터 아티팩트를 포함하며, 개별 플랫폼 아티팩트에 대한 예상 URL과 좌표 등 다른 게시에 대한 참조를 포함하여 적절한 의존성 해결(dependency resolution)을 보장합니다.

* Maven Central과 같은 일부 저장소에서는 루트 모듈에 분류자(classifier)가 없는 JAR 아티팩트(예: `kotlinMultiplatform-1.0.jar`)를 요구합니다. Kotlin Multiplatform 플러그인은 메타데이터 아티팩트가 임베드된 필수 아티팩트를 자동으로 생성합니다. 즉, 저장소의 요구 사항을 충족하기 위해 라이브러리의 루트 모듈에 빈 아티팩트를 추가할 필요가 없습니다.

  > [Gradle](multiplatform-configure-compilations.md#compilation-for-jvm) 및 [Maven](https://kotlinlang.org/docs/maven.html#create-jar-file) 빌드 시스템을 사용한 JAR 아티팩트 생성에 대해 자세히 알아보세요.
  >
  {style="tip"}

* 저장소에서 요구하는 경우 `kotlinMultiplatform` 게시물에 소스 및 문서 아티팩트가 필요할 수도 있습니다. 이 경우 게시 범위(scope) 내에서 [`artifact()`](https://docs.gradle.org/current/javadoc/org/gradle/api/publish/maven/MavenPublication.html#artifact-java.lang.Object-)를 사용하세요.

### 전체 라이브러리 게시하기 {id="publishing-a-complete-library"}

모든 필수 아티팩트를 한 번에 게시하려면 `publishAllPublicationsTo<MavenRepositoryName>` 앰브렐러 작업을 사용하세요.
예시:

```bash
./gradlew publishAllPublicationsToGithubPackagesRepository
```

Maven Local로 게시할 때는 전용 작업을 사용할 수 있습니다:

```bash
./gradlew publishToMavenLocal
```

이 작업들은 모든 타깃별 게시물과 루트 게시물이 함께 게시되도록 보장하여, 라이브러리가 의존성 해결에 완전히 사용될 수 있도록 합니다.

또는 별도의 게시 작업을 사용할 수도 있습니다. 먼저 루트 게시를 실행합니다:

```bash
./gradlew publishKotlinMultiplatformPublicationToMavenLocal
```

이 작업은 타깃별 게시에 대한 정보가 포함된 `*.module` 파일을 게시하지만, 타깃 자체는 게시되지 않은 상태로 남습니다. 프로세스를 완료하려면 각 타깃별 게시를 개별적으로 실행하세요:

```bash
./gradlew publish<TargetName>PublicationToMavenLocal
```

이렇게 하면 모든 아티팩트가 사용 가능하며 올바르게 참조되도록 보장할 수 있습니다.

## 게시 형식 {id="publication-format"}
<primary-label ref="Experimental"/>

기본적으로 Kotlin Multiplatform은 플랫폼 아티팩트를 개별적으로 게시합니다. JVM 및 Android를 제외한 플랫폼 아티팩트를 단일 `.kar` 아카이브로 게시하는 형식을 옵트인할 수 있습니다. `.kar` 파일은 XZ로 추가 압축된 ZIP 아카이브입니다.

이 형식은 게시되는 파일의 수와 크기를 줄여 라이브러리가 [Maven Central의 게시 크기 제한](https://central.sonatype.org/publish/maven-central-publishing-limits/)을 초과하지 않도록 돕습니다. 타깃을 추가해도 더 이상 추가 파일이 생성되지 않으며, 전체 게시 크기가 이전의 단일 타깃 게시보다 작아질 수도 있습니다.

특정 모듈에서 `.kar` 형식 게시를 활성화하려면 해당 모듈의 빌드 스크립트에 다음과 같이 구성합니다:

```kotlin
kotlin {
    publishing {
        publicationFormat.set(KotlinPublicationFormat.KOTLIN_ARCHIVE)
    }
}
```

프로젝트의 모든 모듈에 대해 활성화하려면 `gradle.properties`에 다음 속성을 추가합니다:

```properties
kotlin.publicationFormat=KOTLIN_ARCHIVE
```

> `.kar` 형식으로 게시하는 기능은 [실험적(Experimental)](supported-platforms.md#compose-multiplatform-ui-framework-stability-levels) 기능이지만, 이러한 아티팩트를 사용하는 것은 이미 모든 프로젝트에서 가능합니다.
>
{style="note"}

## 호스트 요구사항 {id="host-requirements"}

Kotlin/Native는 크로스 컴파일을 지원하므로, 어떤 호스트에서든 필요한 `.klib` 아티팩트를 생성할 수 있습니다.
하지만 여전히 유의해야 할 몇 가지 제한 사항이 있습니다.

### Apple 타깃 컴파일 {id="compilation-for-apple-targets"}

모든 호스트를 사용하여 Apple 타깃이 있는 프로젝트의 아티팩트를 생성할 수 있습니다.
그러나 다음의 경우에는 여전히 Mac 머신을 사용해야 합니다:

* 라이브러리나 의존 모듈에 [cinterop 의존성](https://kotlinlang.org/docs/native-c-interop.html)이 있는 경우.
* 프로젝트에 [CocoaPods 연동](multiplatform-cocoapods-overview.md)이 설정되어 있는 경우.
* Apple 타깃용 [최종 바이너리](multiplatform-build-native-binaries.md)를 빌드하거나 테스트해야 하는 경우.

### 게시 중복 방지 {id="duplicating-publications"}

저장소에서 게시물이 중복되는 것을 방지하려면 모든 아티팩트를 단일 호스트에서 게시하세요.
예를 들어 Maven Central은 중복 게시를 명시적으로 금지하며, 중복이 발생할 경우 프로세스가 실패합니다.

## Android 라이브러리 게시 {id="publish-an-android-library"}

Android 라이브러리를 게시하려면 추가 구성이 필요합니다.
기본적으로 Android 라이브러리의 아티팩트는 게시되지 않습니다.

> 이 섹션은 Android Gradle Library 플러그인을 사용하고 있다고 가정합니다.
> 플러그인 설정 방법이나 기존의 레거시 `com.android.library` 플러그인에서 마이그레이션하는 방법은 Android 문서의 [Android Gradle Library 플러그인 설정](https://developer.android.com/kotlin/multiplatform/plugin#migrate) 페이지를 참조하세요.
> 
{style="note"}

아티팩트를 게시하려면 `shared/build.gradle.kts` 파일에 `androidLibrary {}` 블록을 추가하고 KMP DSL을 사용하여 게시를 구성합니다.
예시:

```kotlin
kotlin {
    androidLibrary {
        namespace = "org.example.library"
        compileSdk = libs.versions.android.compileSdk.get().toInt()
        minSdk = libs.versions.android.minSdk.get().toInt()

        // Java 컴파일 지원을 활성화합니다.
        // Java 컴파일이 필요하지 않을 때 빌드 시간을 단축해 줍니다.
        withJava()

        compilations.configureEach {
            compilerOptions.configure {
                jvmTarget.set(
                    JvmTarget.JVM_11
                )
            }
        }
    }
}
```

Android Gradle Library 플러그인은 제품 플레이버(product flavors) 및 빌드 변형(build variants)을 지원하지 않아 구성이 단순화됩니다.
따라서 테스트 소스 세트와 구성을 생성하려면 명시적으로 옵트인해야 합니다. 예시:

```kotlin
kotlin {
    androidLibrary {
        // ...

        // 호스트 측(단위) 테스트를 활성화하고 구성하기 위해 옵트인
        withHostTestBuilder {}.configure {}

        // 소스 세트 이름을 지정하여 기기 테스트를 활성화하기 위해 옵트인
        withDeviceTestBuilder {
            sourceSetTreeName = "test"
        }

        // ...
    }
}
```

이전에는 GitHub Actions 등으로 테스트를 실행할 때 debug 및 release 변형을 별도로 지정해야 했습니다:

```yaml
- target: testDebugUnitTest
  os: ubuntu-latest
- target: testReleaseUnitTest
  os: ubuntu-latest
```

Android Gradle Library 플러그인을 사용하면 소스 세트 이름과 함께 일반 타깃만 지정하면 됩니다:

```yaml
- target: testAndroidHostTest
  os: ubuntu-latest
```

## 소스 게시 비활성화 {id="disable-sources-publication"}

기본적으로 Kotlin Multiplatform Gradle 플러그인은 지정된 모든 타깃의 소스 코드를 게시합니다. 그러나 `shared/build.gradle.kts` 파일에서 `withSourcesJar()` API를 사용하여 소스 게시를 구성하고 비활성화할 수 있습니다:

* 모든 타깃에 대해 소스 게시를 비활성화하려면:

  ```kotlin
  kotlin {
      withSourcesJar(publish = false)

      jvm()
      linuxX64()
  }
  ```

* 지정된 타깃에 대해서만 소스 게시를 비활성화하려면:

  ```kotlin
  kotlin {
       // JVM에 대해서만 소스 게시 비활성화:
      jvm {
          withSourcesJar(publish = false)
      }
      linuxX64()
  }
  ```

* 지정된 타깃을 제외한 모든 타깃에 대해 소스 게시를 비활성화하려면:

  ```kotlin
  kotlin {
      // JVM을 제외한 모든 타깃에 대해 소스 게시 비활성화:
      withSourcesJar(publish = false)

      jvm {
          withSourcesJar(publish = true)
      }
      linuxX64()
  }
  ```

## 라이브러리 홍보하기 {id="promote-your-library"}

여러분의 라이브러리를 [JetBrains 멀티플랫폼 라이브러리 카탈로그](https://klibs.io/)에 등록할 수 있습니다.
이 카탈로그는 타깃 플랫폼을 기반으로 Kotlin Multiplatform 라이브러리를 쉽게 찾을 수 있도록 설계되었습니다.

기준을 충족하는 라이브러리는 자동으로 추가됩니다. 라이브러리가 카탈로그에 표시되도록 하는 방법에 대한 자세한 내용은 [FAQ](https://klibs.io/faq)를 참조하세요.

## 다음 단계 {id="what-s-next"}

* [Kotlin Multiplatform 라이브러리를 Maven Central 저장소에 게시하는 방법 알아보기](multiplatform-publish-libraries-to-maven.md)
* [Kotlin Multiplatform용 라이브러리 설계에 관한 모범 사례 및 팁은 라이브러리 작성자 가이드라인을 참조하세요](https://kotlinlang.org/docs/api-guidelines-build-for-multiplatform.html)