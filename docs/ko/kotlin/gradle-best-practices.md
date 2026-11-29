[//]: # (title: Gradle 모범 사례)

[Gradle](https://docs.gradle.org/current/userguide/userguide.html)은 많은 Kotlin 프로젝트에서 빌드 프로세스를 자동화하고 관리하는 데 사용하는 빌드 시스템입니다.

Gradle을 최대한 활용하면 빌드를 관리하고 기다리는 시간을 줄이고 코딩에 더 많은 시간을 집중할 수 있습니다. 여기서는 프로젝트 **구성(Organize)**과 **최적화(Optimize)**라는 두 가지 핵심 영역으로 나누어 모범 사례를 소개합니다.

## 구성 (Organize) {id="organize"}

이 섹션에서는 명확성, 유지보수성 및 확장성을 개선하기 위해 Gradle 프로젝트를 구조화하는 방법을 다룹니다.

### Kotlin DSL 사용 {id="use-kotlin-dsl"}

기존의 Groovy DSL 대신 Kotlin DSL을 사용하세요. 새로운 언어를 배울 필요가 없으며, 정적 타입 지정(strict typing)의 이점을 얻을 수 있습니다. 정적 타입 지정을 통해 IDE에서 리팩터링 및 자동 완성을 더 효과적으로 지원받을 수 있어 개발 생산성이 향상됩니다.

자세한 내용은 [Gradle의 Kotlin DSL 입문서](https://docs.gradle.org/current/userguide/kotlin_dsl.html)를 참고하세요.

Kotlin DSL이 신규 Gradle 빌드의 기본값이 된 내용에 대해서는 Gradle의 [블로그 글](https://blog.gradle.org/kotlin-dsl-is-now-the-default-for-new-gradle-builds)을 확인하세요.

### 버전 카탈로그 사용 {id="use-a-version-catalog"}

`libs.versions.toml` 파일의 버전 카탈로그(Version Catalog)를 사용하여 의존성 관리를 중앙 집중화하세요. 이를 통해 여러 프로젝트에 걸쳐 버전, 라이브러리 및 플러그인을 일관되게 정의하고 재사용할 수 있습니다.

```toml
[versions]
kotlinxCoroutines = "%coroutinesVersion%"

[libraries]
kotlinxCoroutines = { module = "org.jetbrains.kotlinx:kotlinx-coroutines-core", version.ref = "kotlinxCoroutines" }
```

그런 다음 `build.gradle.kts` 파일에 다음과 같이 의존성을 추가합니다.

```kotlin
dependencies {
    implementation(libs.kotlinxCoroutines)
}
```

자세한 내용은 [의존성 관리 기본 사항](https://docs.gradle.org/current/userguide/dependency_management_basics.html#version_catalog)에 대한 Gradle 문서를 참고하세요.

### 컨벤션 플러그인 사용 {id="use-convention-plugins"}

<primary-label ref="advanced"/>

컨벤션 플러그인(Convention Plugin)을 사용하여 여러 빌드 파일 전반에 공통 빌드 로직을 캡슐화하고 재사용하세요. 공유 구성을 플러그인으로 이전하면 빌드 스크립트를 단순화하고 모듈화하는 데 도움이 됩니다.

초기 설정에는 시간이 다소 걸릴 수 있지만, 한 번 완료하고 나면 유지보수와 새로운 빌드 로직 추가가 수월해집니다.

자세한 내용은 [컨벤션 플러그인](https://docs.gradle.org/current/userguide/plugins.html#sec:convention_plugins)에 대한 Gradle 문서를 참고하세요.

## 최적화 (Optimize) {id="optimize"}

이 섹션에서는 Gradle 빌드의 성능과 효율성을 높이기 위한 전략을 제공합니다.

### 로컬 빌드 캐시 사용 {id="use-local-build-cache"}

로컬 빌드 캐시를 사용하여 다른 빌드에서 생성된 출력물을 재사용함으로써 시간을 절약하세요. 빌드 캐시는 이전에 이미 생성했던 빌드의 출력물을 가져와 활용할 수 있습니다.

자세한 내용은 [빌드 캐시](https://docs.gradle.org/current/userguide/build_cache.html)에 대한 Gradle 문서를 참고하세요.

### 구성 캐시 사용 {id="use-configuration-cache"}

> 구성 캐시(Configuration Cache)는 아직 모든 Gradle 코어 플러그인을 지원하지는 않습니다. 최신 정보는 Gradle의 [지원 플러그인 표](https://docs.gradle.org/current/userguide/configuration_cache_status.html#config_cache:plugins:core)를 확인하세요.
>
{style="note"}

구성 캐시(Configuration Cache)를 사용하면 구성 단계의 결과를 캐싱하고 이후 빌드에서 재사용하여 빌드 성능을 대폭 향상할 수 있습니다. Gradle은 빌드 구성이나 관련 의존성에 변경 사항이 없음을 감지하면 구성 단계를 건너뜁니다.

또한 구성 캐시는 단일 프로젝트 내에서 독립적인 태스크를 병렬로 실행할 수 있도록 하여 빌드 성능을 더욱 개선합니다. 그뿐만 아니라 `org.gradle.parallel` 속성을 암시적으로 활성화하여 서로 다른 프로젝트 간의 태스크가 [병렬로 실행](https://docs.gradle.org/current/userguide/performance.html#sec:enable_parallel_execution)될 수 있도록 합니다.

구성 캐시에 대한 자세한 내용은 [Gradle 문서](https://docs.gradle.org/current/userguide/configuration_cache.html)를 참고하세요.

### 다중 타깃 빌드 시간 개선 {id="improve-build-times-for-multiple-targets"}

멀티플랫폼 프로젝트에 여러 타깃이 포함되어 있는 경우, `build` 및 `assemble`과 같은 태스크는 각 타깃마다 동일한 코드를 여러 번 컴파일할 수 있어 컴파일 시간이 길어집니다.

특정 플랫폼을 적극적으로 개발하고 테스트하는 중이라면, 해당하는 `linkDebug*` 태스크를 대신 실행하세요.

자세한 내용은 [컴파일 시간 단축 팁](native-improving-compilation-time.md#gradle-configuration)을 참고하세요.

### kapt에서 KSP로 마이그레이션 {id="migrate-from-kapt-to-ksp"}

[kapt](kapt.md) 컴파일러 플러그인에 의존하는 라이브러리를 사용하고 있다면, 대신 [Kotlin Symbol Processing (KSP) API](ksp-overview.md)를 사용할 수 있는지 확인해 보세요. KSP API는 애너테이션 프로세싱 시간을 단축하여 빌드 성능을 향상합니다. KSP는 중간 Java 스텁을 생성하지 않고 소스 코드를 직접 처리하므로 kapt보다 빠르고 효율적입니다.

마이그레이션 단계에 대한 안내는 [마이그레이션 가이드](ksp-kapt-migration.md)를 참고하세요.

### 모듈화 적용 {id="use-modularization"}

<primary-label ref="advanced"/>

> 모듈화는 중간 규모에서 대규모 프로젝트에만 효과적입니다. 마이크로서비스 아키텍처 기반 프로젝트에는 이점을 제공하지 않습니다.
>
{style="note"}

모듈화된 프로젝트 구조를 사용하여 빌드 속도를 높이고 병렬 개발을 더 용이하게 만드세요. 프로젝트를 하나의 루트 프로젝트와 하나 이상의 서브프로젝트로 구성합니다. 변경 사항이 특정 서브프로젝트 중 하나에만 영향을 미치는 경우, Gradle은 해당 서브프로젝트만 다시 빌드합니다.

```none
.
└── root-project/
    ├── settings.gradle.kts
    ├── app subproject/
    │   └── build.gradle.kts
    └── lib subproject/
        └── build.gradle.kts
```

자세한 내용은 [Gradle로 프로젝트 구조화하기](https://docs.gradle.org/current/userguide/multi_project_builds.html)에 대한 Gradle 문서를 참고하세요.

### CI/CD 구축 {id="set-up-ci-cd"}
<primary-label ref="advanced"/>

CI/CD 프로세스를 구축하여 증분 빌드(incremental builds)와 의존성 캐싱을 활용해 빌드 시간을 대폭 줄이세요. 영구 스토리지(persistent storage)를 추가하거나 원격 빌드 캐시를 사용하면 이러한 이점을 얻을 수 있습니다. [GitHub](https://github.com/features/actions)과 같은 일부 제공업체는 이 서비스를 별도 설정 없이 바로 사용할 수 있을 정도로 제공하므로, 설정에 많은 시간이 들지 않을 수 있습니다.

[지속적 통합(CI) 시스템에서 Gradle 사용하기](https://cookbook.gradle.org/ci/)에 대한 Gradle 커뮤니티 쿡북을 살펴보세요.

### 원격 빌드 캐시 사용 {id="use-remote-build-cache"}
<primary-label ref="advanced"/>

[로컬 빌드 캐시](#use-local-build-cache)와 마찬가지로, 원격 빌드 캐시(Remote build cache)는 다른 빌드의 출력물을 재사용하여 시간을 절약할 수 있도록 도와줍니다. 직전 빌드뿐만 아니라 다른 누군가가 이미 실행한 모든 이전 빌드의 태스크 출력물을 가져올 수 있습니다.

원격 빌드 캐시는 캐시 서버를 사용하여 빌드 간에 태스크 출력물을 공유합니다. 예를 들어 CI/CD 서버가 있는 개발 환경에서는 서버의 모든 빌드가 원격 캐시를 채웁니다. 새로운 기능 개발을 시작하기 위해 main 브랜치를 체크아웃할 때 증분 빌드를 즉시 활용할 수 있습니다.

다만 인터넷 연결 속도가 느린 경우 캐시된 결과를 전송받는 것이 로컬에서 태스크를 직접 실행하는 것보다 느릴 수 있다는 점을 유의하세요.

자세한 내용은 [빌드 캐시](https://docs.gradle.org/current/userguide/build_cache.html)에 대한 Gradle 문서를 참고하세요.