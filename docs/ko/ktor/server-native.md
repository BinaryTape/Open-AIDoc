[//]: # (title: 네이티브 서버)

<tldr>
<var name="example_name" value="embedded-server-native"/>

<p>
    <b>코드 예제</b>:
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

</tldr>

<link-summary>
Ktor는 Kotlin/Native를 지원하여 추가 런타임이나 가상 머신 없이 서버를 실행할 수 있습니다.
</link-summary>

Ktor는 [Kotlin/Native](https://kotlinlang.org/docs/native-overview.html)를 지원하여 추가 런타임이나 가상 머신 없이도 서버를 실행할 수 있습니다. 현재 Kotlin/Native 환경에서 Ktor 서버를 실행할 때는 다음과 같은 제한 사항이 있습니다.
* `embeddedServer`를 사용하여 [서버를 생성해야 합니다](server-create-and-configure.topic).
* [CIO 엔진](server-engines.md)만 지원됩니다.
* 리버스 프록시(reverse proxy) 없는 [HTTPS](server-ssl.md)는 지원되지 않습니다.

> Kotlin/Native 프로젝트에서 Ktor를 사용하려면 Kotlin 1.7.20부터 기본적으로 활성화되어 있는 [새로운 메모리 관리자(new memory manager)](https://kotlinlang.org/docs/native-memory-manager.html)가 필요합니다.
>
{id="newmm-note" style="note"}

## 의존성 추가 {id="add-dependencies"}

Kotlin/Native 프로젝트의 Ktor 서버에는 최소 두 개의 의존성이 필요합니다.
* `ktor-server-core` (코어 의존성)
* `ktor-server-cio` (CIO 엔진)

다음 예제는 <Path>build.gradle.kts</Path> 파일의 `nativeMain` 소스 세트에 의존성을 추가합니다.

```kotlin
kotlin {
    sourceSets {
        nativeMain.dependencies {
            implementation(ktorLibs.server.core)
            implementation(ktorLibs.server.cio)
        }
    }
}
```

<note>
    위 코드 스니펫은 <a href="server-dependencies.topic#using-version-catalog">
    Ktor 버전 카탈로그</a>를 사용하여 Ktor 의존성을 지정합니다.
</note>

네이티브 서버를 [테스트](server-testing.md)하려면 `nativeTest` 소스 세트에 `ktor-server-test-host` 아티팩트를 추가하세요.

```kotlin
kotlin {
    sourceSets {
        nativeTest.dependencies {
            implementation(libs.kotlin.test)
            implementation(ktorLibs.server.testHost)
        }
    }
}
```

## 네이티브 타깃 구성 {id="native-target"}

필요한 네이티브 타깃을 지정하고 `binaries` 프로퍼티를 사용하여 [네이티브 바이너리를 선언](https://kotlinlang.org/docs/mpp-build-native-binaries.html)합니다.

```kotlin
kotlin {
    val hostOs = System.getProperty("os.name")
    val arch = System.getProperty("os.arch")
    val nativeTarget = when {
        hostOs == "Mac OS X" && arch == "x86_64" -> macosX64("native")
        hostOs == "Mac OS X" && arch == "aarch64" -> macosArm64("native")
        hostOs == "Linux" && (arch == "x86_64" || arch == "amd64") -> linuxX64("native")
        hostOs == "Linux" && arch == "aarch64" -> linuxArm64("native")
        hostOs.startsWith("Windows") -> mingwX64("native")
        // 지원되는 다른 타깃 목록은 다음에서 확인할 수 있습니다: https://ktor.io/docs/server-native.html#targets
        else -> throw GradleException("Host OS is not supported in Kotlin/Native.")
    }

    nativeTarget.apply {
        binaries {
            executable {
                entryPoint = "main"
            }
        }
    }
}
```

> 전체 예제는 [embedded-server-native](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/embedded-server-native)를 참조하세요.
>
{style="tip"}

## 다음 단계 {id="create-server"}

Gradle 빌드 스크립트를 구성한 후, [Ktor 서버 생성](server-create-and-configure.topic)을 계속 진행할 수 있습니다.