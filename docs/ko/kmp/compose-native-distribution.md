[//]: # (title: 네이티브 배포판)

여기에서는 네이티브 배포판에 대해 알아봅니다. 지원되는 모든 시스템에 대한 설치 프로그램(인스톨러)과 패키지를 생성하는 방법, 그리고 배포판과 동일한 설정으로 로컬에서 애플리케이션을 실행하는 방법을 다룹니다.

다음 주제에 대한 자세한 내용을 계속 읽어보세요:

* [Compose Multiplatform Gradle 플러그인이란 무엇인가요](#gradle-plugin)?
* 로컬에서 애플리케이션을 실행하는 등의 [기본 작업에 대한 세부 사항](#basic-tasks) 및 축소(minification)와 난독화(obfuscation) 같은 [고급 작업](#minification-and-obfuscation).
* [JDK 모듈을 포함하는 방법](#including-jdk-modules)과 `ClassNotFoundException` 처리 방법.
* AppCDS 또는 AOT를 사용하여 [데스크톱 시작 시간을 개선하는 방법](#improving-startup-time-with-appcds-and-aot).
* [배포 속성을 지정하는 방법](#specifying-distribution-properties): 패키지 버전, JDK 버전, 출력 디렉터리, 런처 속성, 메타데이터.
* 리소스 라이브러리, JVM 리소스 로딩 또는 패키징된 애플리케이션에 파일 추가를 사용하여 [리소스를 관리하는 방법](#managing-resources).
* Gradle 소스 세트, Kotlin JVM 타깃 또는 수동으로 [소스 세트를 커스터마이징하는 방법](#custom-source-sets).
* 각 OS별 [애플리케이션 아이콘을 지정하는 방법](#application-icon).
* Linux의 패키지 관리자 이메일, macOS의 Apple App Store 앱 카테고리와 같은 [플랫폼별 옵션](#platform-specific-options).
* [macOS 전용 구성](#macos-specific-configuration): 서명(signing), 공증(notarization) 및 `Info.plist`.

## Gradle 플러그인 {id="gradle-plugin"}

이 가이드는 주로 Compose Multiplatform Gradle 플러그인을 사용하여 Compose 애플리케이션을 패키징하는 데 중점을 둡니다.
`org.jetbrains.compose` 플러그인은 기본 패키징, 난독화 및 macOS 코드 서명을 위한 작업을 제공합니다.

이 플러그인은 `jpackage`를 사용하여 애플리케이션을 네이티브 배포판으로 패키징하고 로컬에서 애플리케이션을 실행하는 프로세스를 단순화합니다.
배포 가능한 애플리케이션은 타깃 시스템에 JDK를 설치하지 않고도 필요한 모든 Java 런타임 구성 요소를 포함하는 독립 실행형(self-contained) 설치 가능 바이너리입니다.

패키지 크기를 최소화하기 위해 Gradle 플러그인은 배포 가능한 패키지에 필요한 Java 모듈만 번들링하도록 보장하는 [jlink](https://openjdk.org/jeps/282) 도구를 사용합니다.
그러나 필요한 모듈을 지정하려면 여전히 Gradle 플러그인을 구성해야 합니다.
자세한 내용은 [JDK 모듈 포함하기](#including-jdk-modules) 섹션을 참조하세요.

대안으로 JetBrains에서 개발하지 않은 외부 도구인 [Conveyor](https://www.hydraulic.software)를 사용할 수 있습니다.
Conveyor는 온라인 업데이트, 크로스 빌드 및 기타 다양한 기능을 지원하지만 오픈 소스가 아닌 프로젝트의 경우 [라이선스](https://hydraulic.software/pricing.html)가 필요합니다.
자세한 내용은 [Conveyor 문서](https://conveyor.hydraulic.dev/latest/tutorial/hare/jvm)를 참조하세요.

## 기본 작업 {id="basic-tasks"}

Compose Multiplatform Gradle 플러그인에서 기본적으로 구성 가능한 단위는 `application`입니다(사용 중단된 [Gradle application](https://docs.gradle.org/current/userguide/application_plugin.html) 플러그인과 혼동하지 마세요).

`application` DSL 메서드는 최종 바이너리 세트에 대한 공유 구성을 정의합니다. 즉,
파일 모음을 JDK 배포판과 함께 다양한 형식의 압축 바이너리 설치 프로그램 세트로 패키징할 수 있도록 해줍니다.

지원되는 운영체제에 대해 다음 형식을 사용할 수 있습니다:

* **macOS**: `.dmg` (`TargetFormat.Dmg`), `.pkg` (`TargetFormat.Pkg`)
* **Windows**: `.exe` (`TargetFormat.Exe`), `.msi` (`TargetFormat.Msi`)
* **Linux**: `.deb` (`TargetFormat.Deb`), `.rpm` (`TargetFormat.Rpm`)

다음은 기본 데스크톱 구성이 포함된 `build.gradle.kts` 파일의 예입니다:

```kotlin
import org.jetbrains.compose.desktop.application.dsl.TargetFormat

plugins {
    kotlin("jvm")
    id("org.jetbrains.compose")
}

dependencies {
    implementation(compose.desktop.currentOs)
}

compose.desktop {
    application {
        mainClass = "example.MainKt"

        nativeDistributions {
            targetFormats(TargetFormat.Dmg, TargetFormat.Msi, TargetFormat.Exe)
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="compose.desktop { application { mainClass = "}

프로젝트를 빌드하면 플러그인이 다음 작업을 생성합니다:

<table>
    
<tr>
<td>Gradle 작업</td>
        <td>설명</td>
</tr>

    
<tr>
<td><code>package&lt;FormatName&gt;</code></td> 
        <td>애플리케이션을 해당 <code>FormatName</code> 바이너리로 패키징합니다. 크로스 컴파일은 현재 지원되지 않으므로, 호환되는 해당 OS를 사용해서만 특정 형식을 빌드할 수 있습니다.
            예를 들어, <code>.dmg</code> 바이너리를 빌드하려면 macOS에서 <code>packageDmg</code> 작업을 실행해야 합니다.
            현재 OS와 호환되지 않는 작업은 기본적으로 건너뜁니다.</td>
</tr>

    
<tr>
<td><code>packageDistributionForCurrentOS</code></td>
        <td>애플리케이션에 대한 모든 패키지 작업을 집계합니다. <a href="https://docs.gradle.org/current/userguide/more_about_tasks.html#sec:task_categories">라이프사이클 작업(lifecycle task)</a>입니다.</td>
</tr>

    
<tr>
<td><code>packageUberJarForCurrentOS</code></td>
        <td>현재 운영체제에 대한 모든 종속성을 포함하는 단일 JAR 파일을 생성합니다.
        이 작업은 <code>compose.desktop.currentOS</code>가 <code>compile</code>, <code>implementation</code> 또는 <code>runtime</code> 종속성으로 사용될 것을 기대합니다.</td>
</tr>

    
<tr>
<td><code>run</code></td>
        <td><code>mainClass</code>에 지정된 진입점에서 로컬로 애플리케이션을 실행합니다. <code>run</code> 작업은 전체 런타임과 함께 패키징되지 않은 JVM 애플리케이션을 시작합니다.
        이 접근 방식은 축소된 런타임을 가진 컴팩트한 바이너리 이미지를 생성하는 것에 비해 더 빠르고 디버깅하기 쉽습니다.
        최종 바이너리 이미지를 실행하려면 <code>runDistributable</code> 작업을 대신 사용하세요.</td>
</tr>

    
<tr>
<td><code>createDistributable</code></td>
        <td>설치 프로그램을 생성하지 않고 최종 애플리케이션 이미지를 생성합니다.</td>
</tr>

    
<tr>
<td><code>runDistributable</code></td>
        <td>사전 패키징된 애플리케이션 이미지를 실행합니다.</td>
</tr>

</table>

사용 가능한 모든 작업은 Gradle 도구 창에 나열됩니다. 작업을 실행한 후 Gradle은 `${project.buildDir}/compose/binaries` 디렉터리에 출력 바이너리를 생성합니다.

## JDK 모듈 포함하기 {id="including-jdk-modules"}

배포판 크기를 줄이기 위해 Gradle 플러그인은 필요한 JDK 모듈만 번들링하도록 돕는 [jlink](https://openjdk.org/jeps/282)를 사용합니다.

현재 Gradle 플러그인은 필요한 JDK 모듈을 자동으로 결정하지 않습니다. 이로 인해 컴파일 문제가 발생하지는 않지만,
필요한 모듈을 제공하지 못하면 런타임에 `ClassNotFoundException`이 발생할 수 있습니다.

패키징된 애플리케이션을 실행하거나 `runDistributable` 작업을 실행할 때 `ClassNotFoundException`이 발생하는 경우,
`modules` DSL 메서드를 사용하여 추가 JDK 모듈을 포함할 수 있습니다:

```kotlin
compose.desktop {
    application {
        nativeDistributions {
            modules("java.sql")
            // 또는: includeAllModules = true
        }
    }
}
```

필요한 모듈을 수동으로 지정하거나 `suggestModules`를 실행할 수 있습니다. `suggestModules` 작업은
[jdeps](https://docs.oracle.com/javase/9/tools/jdeps.htm) 정적 분석 도구를 사용하여 누락되었을 수 있는 모듈을 확인합니다.
도구의 출력이 불완전하거나 불필요한 모듈을 나열할 수 있다는 점에 유의하세요.

배포판의 크기가 중요한 요소가 아니며 무시할 수 있는 경우, `includeAllModules` DSL 속성을 사용하여 모든 런타임 모듈을 포함하도록 선택할 수 있습니다.

## AppCDS 및 AOT를 통한 시작 시간 개선 {id="improving-startup-time-with-appcds-and-aot"}

[애플리케이션 클래스 데이터 공유(AppCDS, Application Class-Data Sharing)](https://openjdk.org/jeps/310) 또는
[AOT(ahead-of-time) 캐싱](https://openjdk.org/jeps/514)을 사용하여 데스크톱 애플리케이션의 시작 시간을 개선할 수 있습니다.
벤치마크 결과는 [Compose Multiplatform 1.13.0 릴리스 노트](whats-new-compose-113.md#faster-desktop-startup-with-appcds-or-aot)를
참조하세요.

### 모드 선택 {id="choose-a-mode"}

첫 실행부터 빠른 시작이 필요한지 여부와 [패키징에 사용되는 JDK](#jdk-version) 버전에 따라 모드를 선택합니다:

| 모드             | 최소 JDK | 설명                                                                        | 아카이빙 및 패키징                                                          |
|------------------|----------|-----------------------------------------------------------------------------|------------------------------------------------------------------------------|
| `None`           | —        | AppCDS 또는 AOT 최적화가 없는 기본 동작입니다.                              | —                                                                            |
| `AppCdsAuto`     | 19       | 첫 실행은 느릴 수 있지만, 이후 실행은 더 빨라집니다.                         | 첫 종료 시 시간이 더 소요되면서 아카이브를 생성합니다. 트레이닝 실행이 없습니다. |
| `AppCdsPrebuild` | 21       | 첫 실행부터 더 빠른 시작을 제공합니다.                                      | 트레이닝 실행이 필요하며 패키지에 애플리케이션 아카이브를 포함합니다.        |
| `AotPrebuild`    | 25       | 향상된 링킹 및 JIT 웜업과 함께 첫 실행부터 더 빠른 시작을 제공합니다.       | 트레이닝 실행이 필요하며 패키지에 애플리케이션 캐시를 포함합니다.            |

`None`을 제외한 모든 모드는 애플리케이션이 더 빠르게 시작되도록 돕는 추가 데이터를 포함하므로 배포판 크기가 증가합니다.

### 시작 최적화 구성 {id="configure-startup-optimization"}

모드를 선택한 후, `build.gradle.kts` 파일의 `application {}` 블록 내부에서 특정 빌드 유형에 대한 `aot {}` 블록을 추가합니다.
다음 예제는 `AotPrebuild` 모드를 구성합니다:

```kotlin
import org.jetbrains.compose.desktop.application.dsl.AotMode

compose.desktop {
    application {
        buildTypes.release.aot {
            mode = AotMode.AotPrebuild
            // AOT 로깅 활성화
            logging = true
        }
    }
}
```

### 트레이닝 실행 준비 {id="prepare-a-training-run"}

`AppCdsPrebuild` 및 `AotPrebuild`를 사용할 경우 Gradle 플러그인은 아카이브를 생성하기 위해 패키징 중에 애플리케이션을 실행합니다. 이 실행이 트레이닝 실행(training run)입니다. 패키징은 애플리케이션이 종료된 후 계속됩니다.

CI/CD 파이프라인의 일부로 애플리케이션을 패키징하는 경우,
빌드 환경에서 트레이닝 실행을 위한 그래픽 환경을 제공해야 합니다.

트레이닝 실행 중에 애플리케이션이 초기 창을 표시할 때까지 기다립니다.
특정 기능의 첫 사용도 최적화하려면 해당 화면을 열거나 해당 기능을 사용하세요.
그런 다음 애플리케이션을 닫습니다. 아카이브에는 트레이닝 실행 중에 사용된 클래스가 포함됩니다.

자동 빌드의 경우 초기 창이 나타날 때까지 대기하고,
트레이닝 실행에서 다루고자 하는 추가 작업을 수행한 다음 자동으로 종료되도록 애플리케이션을 구성하세요.
플러그인은 애플리케이션이 이 실행을 식별할 수 있도록 `compose.aot.training-run` 시스템 속성을 `true`로 설정합니다.

다음 예제는 Compose 애플리케이션 진입점에서 해당 속성을 확인하고
트레이닝 실행 중 10초의 지연 후에 종료합니다:

```kotlin
fun main() = application {
    Window(onCloseRequest = ::exitApplication) {
        App()

        if (System.getProperty("compose.aot.training-run") == "true") {
            LaunchedEffect(Unit) {
                delay(10.seconds)
                exitApplication()
            }
        }
    }
}
```

10초 지연은 애플리케이션이 로드될 시간을 허용하기 위한 예시입니다.
안정적인 자동 빌드를 위해서는 `exitApplication()`을 호출하기 전에 초기 창이 표시되고 추가 작업이 완료되었다는 신호를 기다리세요.

## 배포 속성 지정 {id="specifying-distribution-properties"}

### 패키지 버전 {id="package-version"}

네이티브 배포 패키지에는 특정 패키지 버전이 있어야 합니다.
패키지 버전을 지정하기 위해 다음 DSL 속성을 우선순위가 가장 높은 것부터 가장 낮은 순서로 사용할 수 있습니다:

* `nativeDistributions.<os>.<packageFormat>PackageVersion`은 단일 패키지 형식에 대한 버전을 지정합니다.
* `nativeDistributions.<os>.packageVersion`은 단일 타깃 OS에 대한 버전을 지정합니다.
* `nativeDistributions.packageVersion`은 모든 패키지에 대한 버전을 지정합니다.

macOS에서는 다음 DSL 속성을 사용하여 빌드 버전을 지정할 수도 있으며, 우선순위가 가장 높은 것부터 가장 낮은 순서로 나열되어 있습니다:

* `nativeDistributions.macOS.<packageFormat>PackageBuildVersion`은 단일 패키지 형식에 대한 빌드 버전을 지정합니다.
* `nativeDistributions.macOS.packageBuildVersion`은 모든 macOS 패키지에 대한 빌드 버전을 지정합니다.

빌드 버전을 지정하지 않으면 Gradle은 대신 패키지 버전을 사용합니다. macOS에서의 버전 관리에 대한 자세한 내용은
[`CFBundleShortVersionString`](https://developer.apple.com/documentation/bundleresources/information_property_list/cfbundleshortversionstring) 
및 [`CFBundleVersion`](https://developer.apple.com/documentation/bundleresources/information_property_list/cfbundleversion) 문서를 참조하세요.

다음은 우선순위에 따라 패키지 버전을 지정하는 템플릿입니다:

```kotlin
compose.desktop {
    application {
        nativeDistributions {
            // 모든 패키지에 대한 버전
            packageVersion = "..." 
          
            macOS {
              // 모든 macOS 패키지에 대한 버전
              packageVersion = "..."
              // dmg 패키지에 대해서만 적용되는 버전
              dmgPackageVersion = "..." 
              // pkg 패키지에 대해서만 적용되는 버전
              pkgPackageVersion = "..." 
              
              // 모든 macOS 패키지에 대한 빌드 버전
              packageBuildVersion = "..."
              // dmg 패키지에 대해서만 적용되는 빌드 버전
              dmgPackageBuildVersion = "..." 
              // pkg 패키지에 대해서만 적용되는 빌드 버전
              pkgPackageBuildVersion = "..." 
            }
            windows {
              // 모든 Windows 패키지에 대한 버전
              packageVersion = "..."  
              // msi 패키지에 대해서만 적용되는 버전
              msiPackageVersion = "..."
              // exe 패키지에 대해서만 적용되는 버전
              exePackageVersion = "..." 
            }
            linux {
              // 모든 Linux 패키지에 대한 버전
              packageVersion = "..."
              // deb 패키지에 대해서만 적용되는 버전
              debPackageVersion = "..."
              // rpm 패키지에 대해서만 적용되는 버전
              rpmPackageVersion = "..."
            }
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="compose.desktop { application { nativeDistributions { packageVersion ="}

패키지 버전을 정의하려면 다음 규칙을 따르세요:

<table>
    
<tr>
<td>파일 유형</td>
        <td>버전 형식</td>
        <td>세부 사항</td>
</tr>

    
<tr>
<td><code>dmg</code>, <code>pkg</code></td>
        <td><code>MAJOR[.MINOR][.PATCH]</code></td>
        <td>
            <ul>
                <li><code>MAJOR</code>는 음이 아닌 정수입니다.</li>
                <li><code>MINOR</code>는 선택적이며 음이 아닌 정수입니다.</li>
                <li><code>PATCH</code>는 선택적이며 음이 아닌 정수입니다.</li>
            </ul>
        </td>
</tr>

    
<tr>
<td><code>msi</code>, <code>exe</code></td>
        <td><code>MAJOR.MINOR.BUILD</code></td>
        <td>
            <ul>
                <li><code>MAJOR</code>는 최댓값이 255인 음이 아닌 정수입니다.</li>
                <li><code>MINOR</code>는 최댓값이 255인 음이 아닌 정수입니다.</li>
                <li><code>BUILD</code>는 최댓값이 65535인 음이 아닌 정수입니다.</li>
            </ul>
        </td>
</tr>

    
<tr>
<td><code>deb</code></td>
        <td><code>[EPOCH:]UPSTREAM_VERSION[-DEBIAN_REVISION]</code></td>
        <td>
            <ul>
                <li><code>EPOCH</code>는 선택적이며 음이 아닌 정수입니다.</li>
                <li><code>UPSTREAM_VERSION</code>:
                    <ul>
                        <li>영숫자와 <code>.</code>, <code>+</code>, <code>-</code>, <code>~</code> 문자만 포함할 수 있습니다.</li>
                        <li>숫자로 시작해야 합니다.</li>
                    </ul>
                </li>
                <li><code>DEBIAN_REVISION</code>:
                    <ul>
                        <li>선택 사항입니다.</li>
                        <li>영숫자와 <code>.</code>, <code>+</code>, <code>~</code> 문자만 포함할 수 있습니다.</li>
                    </ul>
                </li>
            </ul>
            자세한 내용은 <a href="https://www.debian.org/doc/debian-policy/ch-controlfields.html#version">Debian 문서</a>를 참조하세요.
        </td>
</tr>

    
<tr>
<td><code>rpm</code></td>
        <td>모든 형식</td>
        <td>버전에 <code>-</code>(대시) 문자가 포함되어서는 안 됩니다.</td>
</tr>

</table>

### JDK 버전 {id="jdk-version"}

플러그인은 [JDK 17](https://openjdk.java.net/projects/jdk/17/) 이상이 필요한 `jpackage`를 사용합니다.
JDK 버전을 지정할 때 다음 요구 사항 중 하나 이상을 충족하는지 확인하세요:

* `JAVA_HOME` 환경 변수가 호환되는 JDK 버전을 가리킵니다.
* `javaHome` 속성이 DSL을 통해 설정되어 있습니다:

  ```kotlin
  compose.desktop {
      application {
          javaHome = System.getenv("JDK_17")
      }
  }
  ```

### 출력 디렉터리 {id="output-directory"}

네이티브 배포판에 커스텀 출력 디렉터리를 사용하려면 아래와 같이 `outputBaseDir` 속성을 구성합니다:

```kotlin
compose.desktop {
    application {
        nativeDistributions {
            outputBaseDir.set(project.layout.buildDirectory.dir("customOutputDir"))
        }
    }
}
```

### 런처 속성 {id="launcher-properties"}

애플리케이션 시작 프로세스를 맞춤 설정하기 위해 다음 속성을 커스터마이징할 수 있습니다:

<table>
  
<tr>
<td>속성</td>
    <td>설명</td>
</tr>

  
<tr>
<td><code>mainClass</code></td>
    <td><code>main</code> 메서드가 포함된 클래스의 정규화된 이름(FQCN)입니다.</td>
</tr>

  
<tr>
<td><code>args</code></td>
    <td>애플리케이션의 <code>main</code> 메서드에 전달할 인수입니다.</td>
</tr>

  
<tr>
<td><code>jvmArgs</code></td>
    <td>애플리케이션의 JVM에 전달할 인수입니다.</td>
</tr>

</table>

구성 예시는 다음과 같습니다:

```kotlin
compose.desktop {
    application {
        mainClass = "MainKt"
        args += listOf("-customArgument")
        jvmArgs += listOf("-Xmx2G")
    }
}
```

### 메타데이터 {id="metadata"}

`nativeDistributions` DSL 블록 내에서 다음 속성을 구성할 수 있습니다:

<table>
  
<tr>
<td>속성</td>
    <td>설명</td>
    <td>기본값</td>
</tr>

  
<tr>
<td><code>packageName</code></td>
    <td>애플리케이션의 이름입니다.</td>
    <td>Gradle 프로젝트의 <a href="https://docs.gradle.org/current/javadoc/org/gradle/api/Project.html#getName--">이름(name)</a></td>
</tr>

  
<tr>
<td><code>packageVersion</code></td>
    <td>애플리케이션의 버전입니다.</td>
    <td>Gradle 프로젝트의 <a href="https://docs.gradle.org/current/javadoc/org/gradle/api/Project.html#getVersion--">버전(version)</a></td>
</tr>

  
<tr>
<td><code>description</code></td>
    <td>애플리케이션에 대한 설명입니다.</td>
    <td>없음</td>
</tr>

  
<tr>
<td><code>copyright</code></td>
    <td>애플리케이션의 저작권 정보입니다.</td>
    <td>없음</td>
</tr>

  
<tr>
<td><code>vendor</code></td>
    <td>애플리케이션 공급업체(vendor)입니다.</td>
    <td>없음</td>
</tr>

  
<tr>
<td><code>licenseFile</code></td>
    <td>애플리케이션의 라이선스 파일입니다.</td>
    <td>없음</td>
</tr>

</table> 

구성 예시는 다음과 같습니다:

```kotlin
compose.desktop {
    application {
        nativeDistributions {
            packageName = "ExampleApp"
            packageVersion = "0.1-SNAPSHOT"
            description = "Compose Multiplatform App"
            copyright = "© 2024 My Name. All rights reserved."
            vendor = "Example vendor"
            licenseFile.set(project.file("LICENSE.txt"))
        }
    }
}
```

## 리소스 관리 {id="managing-resources"}

리소스를 패키징하고 로드하기 위해 Compose Multiplatform 리소스 라이브러리, JVM 리소스 로딩을 사용하거나 패키징된 애플리케이션에 파일을 추가할 수 있습니다.

### 리소스 라이브러리 {id="resources-library"}

프로젝트의 리소스를 설정하는 가장 간단한 방법은 리소스 라이브러리를 사용하는 것입니다.
리소스 라이브러리를 사용하면 지원되는 모든 플랫폼의 공통 코드에서 리소스에 접근할 수 있습니다.
자세한 내용은 [멀티플랫폼 리소스](compose-multiplatform-resources.md)를 참조하세요.

### JVM 리소스 로딩 {id="jvm-resource-loading"}

데스크톱용 Compose Multiplatform은 JVM 플랫폼에서 작동하므로 `java.lang.Class` API를 사용하여
`.jar` 파일에서 리소스를 로드할 수 있습니다. [`Class::getResource`](https://docs.oracle.com/en/java/javase/15/docs/api/java.base/java/lang/Class.html#getResource(java.lang.String))
또는 [`Class::getResourceAsStream`](https://docs.oracle.com/en/java/javase/15/docs/api/java.base/java/lang/Class.html#getResourceAsStream(java.lang.String))을 통해
`src/main/resources` 디렉터리에 있는 파일에 접근할 수 있습니다.

### 패키징된 애플리케이션에 파일 추가하기 {id="adding-files-to-packaged-application"}

타깃 전용 에셋이 있고 macOS 패키지에는 포함해야 하지만 Windows 패키지에는 포함하지 않아야 하는 경우처럼 `.jar` 파일에서 리소스를 로드하는 것이 덜 실용적인 시나리오가 있습니다.

이러한 경우 Gradle 플러그인을 구성하여 설치 디렉터리에 추가 리소스 파일을 포함할 수 있습니다.
다음과 같이 DSL을 사용하여 루트 리소스 디렉터리를 지정합니다:

```kotlin
compose.desktop {
    application {
        mainClass = "MainKt"
        nativeDistributions {
            targetFormats(TargetFormat.Dmg, TargetFormat.Msi, TargetFormat.Deb)
            packageVersion = "1.0.0"

            appResourcesRootDir.set(project.layout.projectDirectory.dir("resources"))
        }
    }
}
```

위의 예에서 루트 리소스 디렉터리는 `<PROJECT_DIR>/resources`로 정의됩니다.

Gradle 플러그인은 다음과 같이 리소스 하위 디렉터리의 파일을 포함합니다:

1. **공통 리소스:**
`<RESOURCES_ROOT_DIR>/common`에 있는 파일은 타깃 OS나 아키텍처에 관계없이 모든 패키지에 포함됩니다.

2. **OS별 리소스:**
`<RESOURCES_ROOT_DIR>/<OS_NAME>`에 있는 파일은 특정 운영체제용으로 빌드된 패키지에만 포함됩니다.
`<OS_NAME>`의 유효한 값은 `windows`, `macos`, `linux`입니다.

3. **OS 및 아키텍처별 리소스:**
`<RESOURCES_ROOT_DIR>/<OS_NAME>-<ARCH_NAME>`에 있는 파일은 특정 운영체제 및 CPU 아키텍처 조합용으로 빌드된 패키지에만 포함됩니다.
`<ARCH_NAME>`의 유효한 값은 `x64` 및 `arm64`입니다.
예를 들어 `<RESOURCES_ROOT_DIR>/macos-arm64`에 있는 파일은 Apple Silicon Mac용 패키지에만 포함됩니다.

`compose.application.resources.dir` 시스템 속성을 사용하여 포함된 리소스에 접근할 수 있습니다:

```kotlin
import java.io.File

val resourcesDir = File(System.getProperty("compose.application.resources.dir"))

fun main() {
    println(resourcesDir.resolve("resource.txt").readText())
}
```

## 커스텀 소스 세트 {id="custom-source-sets"}

`org.jetbrains.kotlin.jvm` 또는 `org.jetbrains.kotlin.multiplatform` 플러그인을 사용하는 경우 기본 구성을 활용할 수 있습니다:

* `org.jetbrains.kotlin.jvm`을 사용한 구성은 `main` [소스 세트](https://docs.gradle.org/current/userguide/java_plugin.html#source_sets)의 콘텐츠를 포함합니다.
* `org.jetbrains.kotlin.multiplatform`을 사용한 구성은 단일 [JVM 타깃](multiplatform-dsl-reference.md#targets)의 콘텐츠를 포함합니다.
  여러 JVM 타깃을 정의하면 기본 구성이 비활성화됩니다. 이 경우 플러그인을 수동으로 구성하거나 단일 타깃을 지정해야 합니다(아래 참조).

기본 구성이 모호하거나 충분하지 않은 경우 여러 가지 방법으로 커스터마이징할 수 있습니다:

Gradle [소스 세트](https://docs.gradle.org/current/userguide/java_plugin.html#source_sets) 사용:

``` kotlin
plugins {
    kotlin("jvm")
    id("org.jetbrains.compose")
}
val customSourceSet = sourceSets.create("customSourceSet")
compose.desktop {
    application {
        from(customSourceSet)
    }
}
``` 

Kotlin [JVM 타깃](multiplatform-dsl-reference.md#targets) 사용:

``` kotlin
plugins {
    kotlin("multiplatform")
    id("org.jetbrains.compose")
} 
kotlin {
    jvm("customJvmTarget") {}
}
compose.desktop {
    application {
        from(kotlin.targets["customJvmTarget"])
    }
}
```

수동 구성:

* `disableDefaultConfiguration`을 사용하여 기본 설정을 비활성화합니다.
* `fromFiles`를 사용하여 포함할 파일을 지정합니다.
* 메인 클래스가 포함된 `.jar` 파일을 가리키도록 `mainJar` 파일 속성을 지정합니다.
* `dependsOn`을 사용하여 모든 플러그인 작업에 작업 종속성을 추가합니다.
``` kotlin
compose.desktop {
    application {
        disableDefaultConfiguration()
        fromFiles(project.fileTree("libs/") { include("**/*.jar") })
        mainJar.set(project.file("main.jar"))
        dependsOn("mainJarTask")
    }
}
```

## 애플리케이션 아이콘 {id="application-icon"}

앱 아이콘이 다음 OS별 형식으로 준비되어 있는지 확인하세요:

* macOS용 `.icns`
* Windows용 `.ico`
* Linux용 `.png`

```kotlin
compose.desktop {
    application {
        nativeDistributions {
            macOS {
                iconFile.set(project.file("icon.icns"))
            }
            windows {
                iconFile.set(project.file("icon.ico"))
            }
            linux {
                iconFile.set(project.file("icon.png"))
            }
        }
    }
}
```

## 플랫폼별 옵션 {id="platform-specific-options"}

플랫폼별 설정은 해당 DSL 블록을 사용하여 구성할 수 있습니다:

``` kotlin
compose.desktop {
    application {
        nativeDistributions {
            macOS {
                // macOS용 옵션
            }
            windows {
                // Windows용 옵션
            }
            linux {
                // Linux용 옵션
            }
        }
    }
}
```

다음 표에서는 지원되는 모든 플랫폼별 옵션을 설명합니다. 문서화되지 않은 속성을 사용하는 것은 **권장되지 않습니다**.

<table>
    
<tr>
<td>플랫폼</td>
        <td>옵션</td>
        <td width="500">설명</td>
</tr>

    
<tr>
<td rowspan="3">모든 플랫폼</td>
        <td><code>iconFile.set(File("PATH_TO_ICON"))</code></td>
        <td>애플리케이션의 플랫폼별 아이콘 경로를 지정합니다. 자세한 내용은 <a href="#application-icon">애플리케이션 아이콘</a> 섹션을 참조하세요.</td>
</tr>

    
<tr>
<td><code>packageVersion = "1.0.0"</code></td>
        <td>플랫폼별 패키지 버전을 설정합니다. 자세한 내용은 <a href="#package-version">패키지 버전</a> 섹션을 참조하세요.</td>
</tr>

    
<tr>
<td><code>installationPath = "PATH_TO_INST_DIR"</code></td>
        <td>기본 설치 디렉터리의 절대 경로 또는 상대 경로를 지정합니다.
            Windows에서는 <code>dirChooser = true</code>를 사용하여 설치 중에 사용자가 경로를 커스텀하도록 활성화할 수도 있습니다.</td>
</tr>

    
<tr>
<td rowspan="8">Linux</td>
        <td><code>packageName = "custom-package-name"</code></td>
        <td>기본 애플리케이션 이름을 재정의(override)합니다.</td>
</tr>

    
<tr>
<td><code>debMaintainer = "maintainer@example.com"</code></td>
        <td>패키지 관리자의 이메일을 지정합니다.</td>
</tr>

    
<tr>
<td><code>menuGroup = "my-example-menu-group"</code></td>
        <td>애플리케이션의 메뉴 그룹을 정의합니다.</td>
</tr>

    
<tr>
<td><code>appRelease = "1"</code></td>
        <td>rpm 패키지의 release 값 또는 deb 패키지의 revision 값을 설정합니다.</td>
</tr>

    
<tr>
<td><code>appCategory = "CATEGORY"</code></td>
        <td>rpm 패키지의 group 값 또는 deb 패키지의 section 값을 할당합니다.</td>
</tr>

    
<tr>
<td><code>rpmLicenseType = "TYPE_OF_LICENSE"</code></td>
        <td>rpm 패키지의 라이선스 유형을 나타냅니다.</td>
</tr>

    
<tr>
<td><code>debPackageVersion = "DEB_VERSION"</code></td>
        <td>deb 전용 패키지 버전을 설정합니다. 자세한 내용은 <a href="#package-version">패키지 버전</a> 섹션을 참조하세요.</td>
</tr>

    
<tr>
<td><code>rpmPackageVersion = "RPM_VERSION"</code></td>
        <td>rpm 전용 패키지 버전을 설정합니다. 자세한 내용은 <a href="#package-version">패키지 버전</a> 섹션을 참조하세요.</td>
</tr>

    
<tr>
<td rowspan="15">macOS</td>
        <td><code>bundleID</code></td>
        <td>
            고유한 애플리케이션 식별자를 지정하며, 영숫자(<code>A-Z</code>, <code>a-z</code>, <code>0-9</code>), 하이픈(<code>-</code>), 
            마침표(<code>.</code>)만 포함할 수 있습니다. 역방향 DNS 표기법(<code>com.mycompany.myapp</code>)을 사용하는 것이 권장됩니다.
        </td>
</tr>

    
<tr>
<td><code>packageName</code></td>
        <td>애플리케이션의 이름입니다.</td>
</tr>

    
<tr>
<td><code>dockName</code></td>
        <td>
            메뉴 표시줄, "&lt;App&gt; 정보" 메뉴 항목 및 Dock에 표시되는 애플리케이션의 이름입니다. 기본값은 <code>packageName</code>입니다.
        </td>
</tr>

    
<tr>
<td><code>minimumSystemVersion</code></td>
        <td>
            애플리케이션을 실행하는 데 필요한 최소 macOS 버전입니다. 자세한 내용은
            <a href="https://developer.apple.com/documentation/bundleresources/information_property_list/lsminimumsystemversion">
                <code>LSMinimumSystemVersion</code></a>을 참조하세요.
        </td>
</tr>

    
<tr>
<td><code>signing</code>, <code>notarization</code>, <code>provisioningProfile</code>, <code>runtimeProvisioningProfile</code></td>
        <td>
            <a href="https://github.com/JetBrains/compose-multiplatform/tree/master/tutorials/Signing_and_notarization_on_macOS">
               macOS용 배포판 서명 및 공증</a> 튜토리얼을 참조하세요.
        </td>
</tr>

    
<tr>
<td><code>appStore = true</code></td>
        <td>Apple App Store용으로 앱을 빌드하고 서명할지 여부를 지정합니다. 최소 JDK 17이 필요합니다.</td>
</tr>

    
<tr>
<td><code>appCategory</code></td>
        <td>
            Apple App Store용 앱의 카테고리입니다. App Store용으로 빌드할 때 기본값은 
            <code>public.app-category.utilities</code>이며, 그렇지 않으면 <code>Unknown</code>입니다.
            유효한 카테고리 목록은 
            <a href="https://developer.apple.com/documentation/bundleresources/information_property_list/lsapplicationcategorytype">
                <code>LSApplicationCategoryType</code>
            </a>을 참조하세요.
        </td>
</tr>

    
<tr>
<td><code>entitlementsFile.set(File("PATH_ENT"))</code></td>
        <td>
            서명 시 사용되는 엔타이틀먼트(entitlements)가 포함된 파일의 경로를 지정합니다. 커스텀 파일을 제공할 때 
            Java 애플리케이션에 필요한 엔타이틀먼트를 반드시 추가해야 합니다. App Store용으로 빌드할 때 사용되는 기본 파일은 
            <a href="https://github.com/openjdk/jdk/blob/master/src/jdk.jpackage/macosx/classes/jdk/jpackage/internal/resources/sandbox.plist">
                sandbox.plist</a>를 참조하세요. 이 기본 파일은 JDK 버전에 따라 다를 수 있습니다. 파일이 지정되지 않은 경우 플러그인은 
            <code>jpackage</code>에서 제공하는 기본 엔타이틀먼트를 사용합니다. 자세한 내용은
            <a href="https://github.com/JetBrains/compose-multiplatform/tree/master/tutorials/Signing_and_notarization_on_macOS">
               macOS용 배포판 서명 및 공증</a> 튜토리얼을 참조하세요.
        </td>
</tr>

    
<tr>
<td><code>runtimeEntitlementsFile.set(File("PATH_R_ENT"))</code></td>
        <td>
            JVM 런타임에 서명할 때 사용되는 엔타이틀먼트가 포함된 파일의 경로를 지정합니다. 커스텀 파일을 제공할 때 
            Java 애플리케이션에 필요한 엔타이틀먼트를 반드시 추가해야 합니다. App Store용으로 빌드할 때 사용되는 기본 파일은 
            <a href="https://github.com/openjdk/jdk/blob/master/src/jdk.jpackage/macosx/classes/jdk/jpackage/internal/resources/sandbox.plist">
                sandbox.plist</a>를 참조하세요. 이 기본 파일은 JDK 버전에 따라 다를 수 있습니다. 파일이 지정되지 않은 경우 플러그인은 
            <code>jpackage</code>에서 제공하는 기본 엔타이틀먼트를 사용합니다. 자세한 내용은
            <a href="https://github.com/JetBrains/compose-multiplatform/tree/master/tutorials/Signing_and_notarization_on_macOS">
               macOS용 배포판 서명 및 공증</a> 튜토리얼을 참조하세요.
        </td>
</tr>

    
<tr>
<td><code>dmgPackageVersion = "DMG_VERSION"</code></td>
        <td>
            DMG 전용 패키지 버전을 설정합니다. 자세한 내용은 <a href="#package-version">패키지 버전</a> 섹션을 참조하세요.
        </td>
</tr>

    
<tr>
<td><code>pkgPackageVersion = "PKG_VERSION"</code></td>
        <td>
            PKG 전용 패키지 버전을 설정합니다. 자세한 내용은 <a href="#package-version">패키지 버전</a> 섹션을 참조하세요.
        </td>
</tr>

    
<tr>
<td><code>packageBuildVersion = "DMG_VERSION"</code></td>
        <td>
            패키지 빌드 버전을 설정합니다. 자세한 내용은 <a href="#package-version">패키지 버전</a> 섹션을 참조하세요.
        </td>
</tr>

    
<tr>
<td><code>dmgPackageBuildVersion = "DMG_VERSION"</code></td>
        <td>
            DMG 전용 패키지 빌드 버전을 설정합니다. 자세한 내용은 <a href="#package-version">패키지 버전</a> 섹션을 참조하세요.
        </td>
</tr>

    
<tr>
<td><code>pkgPackageBuildVersion = "PKG_VERSION"</code></td>
        <td>
            PKG 전용 패키지 빌드 버전을 설정합니다. 자세한 내용은 <a href="#package-version">패키지 버전</a> 섹션을 참조하세요.
        </td>
</tr>

    
<tr>
<td><code>infoPlist</code></td>
        <td><a href="#information-property-list-on-macos">macOS의 <code>Info.plist</code></a> 섹션을 참조하세요.</td>
</tr>

        
<tr>
<td rowspan="7">Windows</td>
            <td><code>console = true</code></td>
            <td>애플리케이션용 콘솔 런처를 추가합니다.</td>
</tr>

        
<tr>
<td><code>dirChooser = true</code></td>
            <td>설치 중에 설치 경로를 커스터마이징할 수 있도록 활성화합니다.</td>
</tr>

        
<tr>
<td><code>perUserInstall = true</code></td>
            <td>사용자별(per-user) 단위로 애플리케이션을 설치할 수 있도록 활성화합니다.</td>
</tr>

        
<tr>
<td><code>menuGroup = "start-menu-group"</code></td>
            <td>지정된 시작 메뉴 그룹에 애플리케이션을 추가합니다.</td>
</tr>

        
<tr>
<td><code>upgradeUuid = "UUID"</code></td>
            <td>설치된 버전보다 최신 버전이 있는 경우 사용자가 설치 프로그램을 통해 애플리케이션을 업데이트할 수 있도록 하는 고유 ID를 지정합니다. 
            이 값은 단일 애플리케이션에 대해 일정하게 유지되어야 합니다. 
            자세한 내용은 <a href="https://wixtoolset.org/documentation/manual/v3/howtos/general/generate_guids.html">방법: GUID 생성</a>을 참조하세요.</td>
</tr>

        
<tr>
<td><code>msiPackageVersion = "MSI_VERSION"</code></td>
            <td>MSI 전용 패키지 버전을 설정합니다. 자세한 내용은 <a href="#package-version">패키지 버전</a> 섹션을 참조하세요.</td>
</tr>

        
<tr>
<td><code>exePackageVersion = "EXE_VERSION"</code></td>
            <td>EXE 전용 패키지 버전을 설정합니다. 자세한 내용은 <a href="#package-version">패키지 버전</a> 섹션을 참조하세요.</td>
</tr>

</table>

## macOS 전용 구성 {id="macos-specific-configuration"}

### macOS에서의 서명 및 공증 {id="signing-and-notarization-on-macos"}

최신 macOS 버전에서는 인터넷에서 다운로드한 서명되지 않은 애플리케이션의 실행을 허용하지 않습니다. 이러한 애플리케이션을 실행하려고 하면 다음과 같은 오류가 발생합니다: "YourApp is damaged and can't be open. You should eject the disk image" (YourApp이 손상되었기 때문에 열 수 없습니다. 디스크 이미지를 추출해야 합니다).

애플리케이션을 서명하고 공증하는 방법을 알아보려면 [튜토리얼](https://github.com/JetBrains/compose-multiplatform/blob/master/tutorials/Signing_and_notarization_on_macOS/README.md)을 참조하세요.

### macOS의 정보 프로퍼티 리스트(Info.plist) {id="information-property-list-on-macos"}

DSL은 필수적인 플랫폼별 커스터마이징을 지원하지만, 제공되는 기능을 넘어서는 경우가 있을 수 있습니다.
DSL에 표현되지 않은 `Info.plist` 값을 지정해야 하는 경우, 해결 방법으로 원시(raw) XML 스니펫을 포함할 수 있습니다. 이 XML은 애플리케이션의 `Info.plist`에 추가됩니다.

#### 예제: 딥 링크(Deep linking) {id="example-deep-linking"}

1. `build.gradle.kts` 파일에 커스텀 URL 스킴을 정의합니다:

    ``` kotlin
    compose.desktop {
      application {
          mainClass = "MainKt"
          nativeDistributions {
              targetFormats(TargetFormat.Dmg)
              packageName = "Deep Linking Example App"
              macOS {
                  bundleID = "org.jetbrains.compose.examples.deeplinking"
                  infoPlist {
                      extraKeysRawXml = macExtraPlistKeys
                  }
              }
          }
      }
    }
    
    val macExtraPlistKeys: String
      get() = """
        <key>CFBundleURLTypes</key>
        <array>
          <dict>
            <key>CFBundleURLName</key>
            <string>Example deep link</string>
            <key>CFBundleURLSchemes</key>
            <array>
              <string>compose</string>
            </array>
          </dict>
        </array>
      """
    ```
    {initial-collapse-state="collapsed" collapsible="true" collapsed-title="infoPlist { extraKeysRawXml = macExtraPlistKeys"}

2. `src/main/main.kt` 파일에서 `java.awt.Desktop` 클래스를 사용하여 URI 핸들러를 설정합니다:

    ``` kotlin 
    import androidx.compose.material.MaterialTheme
    import androidx.compose.material.Text
    import androidx.compose.runtime.getValue
    import androidx.compose.runtime.mutableStateOf
    import androidx.compose.runtime.setValue
    import androidx.compose.ui.window.singleWindowApplication
    import java.awt.Desktop
    
    fun main() {
      var text by mutableStateOf("Hello, World!")
    
      try {
          Desktop.getDesktop().setOpenURIHandler { event ->
              text = "Open URI: " + event.uri
          }
      } catch (e: UnsupportedOperationException) {
          println("setOpenURIHandler is unsupported")
      }
    
      singleWindowApplication {
          MaterialTheme {
              Text(text)
          }
      }
    }
    ```
    {initial-collapse-state="collapsed" collapsible="true" collapsed-title="Desktop.getDesktop().setOpenURIHandler { event ->"}

3. `runDistributable` 작업을 실행합니다: `./gradlew runDistributable`.

그 결과 브라우저에서 `compose://foo/bar`와 같은 링크를 애플리케이션으로 리디렉션할 수 있습니다.

## 축소 및 난독화 {id="minification-and-obfuscation"}

Compose Multiplatform Gradle 플러그인에는 [ProGuard](https://www.guardsquare.com/proguard)에 대한 지원이 내장되어 있습니다.
ProGuard는 코드 축소(minification) 및 난독화(obfuscation)를 위한 [오픈 소스 도구](https://github.com/Guardsquare/proguard)입니다.

각 *기본(default)* 패키징 작업(ProGuard 미사용)에 대해 Gradle 플러그인은 *릴리스(release)* 작업(ProGuard 사용)을 제공합니다:

<table>
  
<tr>
<td width="400">Gradle 작업</td>
    <td>설명</td>
</tr>

  
<tr>
<td>
        <p>기본: <code>createDistributable</code></p>
        <p>릴리스: <code>createReleaseDistributable</code></p>
    </td>
    <td>번들링된 JDK 및 리소스를 포함하는 애플리케이션 이미지를 생성합니다.</td>
</tr>

  
<tr>
<td>
        <p>기본: <code>runDistributable</code></p>
        <p>릴리스: <code>runReleaseDistributable</code></p>
    </td>
    <td>번들링된 JDK 및 리소스를 포함하는 애플리케이션 이미지를 실행합니다.</td>
</tr>

  
<tr>
<td>
        <p>기본: <code>run</code></p>
        <p>릴리스: <code>runRelease</code></p>
    </td>
    <td>Gradle JDK를 사용하여 패키징되지 않은 애플리케이션 <code>.jar</code>를 실행합니다.</td>
</tr>

  
<tr>
<td>
        <p>기본: <code>package&lt;FORMAT_NAME&gt;</code></p>
        <p>릴리스: <code>packageRelease&lt;FORMAT_NAME&gt;</code></p>
    </td>
    <td>애플리케이션 이미지를 <code>&lt;FORMAT_NAME&gt;</code> 파일로 패키징합니다.</td>
</tr>

  
<tr>
<td>
        <p>기본: <code>packageDistributionForCurrentOS</code></p>
        <p>릴리스: <code>packageReleaseDistributionForCurrentOS</code></p>
    </td>
    <td>애플리케이션 이미지를 현재 OS와 호환되는 형식으로 패키징합니다.</td>
</tr>

  
<tr>
<td>
        <p>기본: <code>packageUberJarForCurrentOS</code></p>
        <p>릴리스: <code>packageReleaseUberJarForCurrentOS</code></p>
    </td>
    <td>애플리케이션 이미지를 uber(fat) `.jar`로 패키징합니다.</td>
</tr>

  
<tr>
<td>
        <p>기본: <code>notarize&lt;FORMAT_NAME&gt;</code></p>
        <p>릴리스: <code>notarizeRelease&lt;FORMAT_NAME&gt;</code></p>
    </td>
    <td>공증을 위해 <code>&lt;FORMAT_NAME&gt;</code> 애플리케이션 이미지를 업로드합니다(macOS 전용).</td>
</tr>

  
<tr>
<td>
        <p>기본: <code>checkNotarizationStatus</code></p>
        <p>릴리스: <code>checkReleaseNotarizationStatus</code></p>
    </td>
    <td>공증 성공 여부를 확인합니다(macOS 전용).</td>
</tr>

</table>

기본 구성은 몇 가지 사전 정의된 ProGuard 규칙을 활성화합니다:

* 애플리케이션 이미지가 축소되어 사용되지 않는 클래스가 제거됩니다.
* `compose.desktop.application.mainClass`가 진입점으로 사용됩니다.
* Compose 런타임이 계속 정상 동작하도록 보장하는 몇 가지 `keep` 규칙이 포함됩니다.

대부분의 경우 축소된 애플리케이션을 생성하기 위해 추가 구성이 필요하지 않습니다.
그러나 리플렉션을 통해 클래스에 접근하는 경우처럼 ProGuard가 바이트코드의 특정 사용을 추적하지 못할 수 있습니다.
ProGuard 처리 후에만 나타나는 문제가 발생하는 경우 커스텀 규칙을 추가해야 할 수 있습니다.

다음 옵션을 사용하여 `buildTypes.release.proguard` 블록 내의 Gradle DSL로 ProGuard를 구성할 수 있습니다:

* `configurationFiles`는 커스텀 ProGuard 구성 파일을 지정합니다.
    ```kotlin
    compose.desktop {
        application {
            buildTypes.release.proguard {
                configurationFiles.from(project.file("compose-desktop.pro"))
            }
        }
    }
    ```
    {initial-collapse-state="collapsed" collapsible="true" collapsed-title='configurationFiles.from(project.file("compose-desktop.pro"))'}

* `obfuscate`는 코드 난독화를 활성화합니다. 난독화는 기본적으로 비활성화되어 있습니다.
    ```kotlin
    compose.desktop {
        application {
            buildTypes.release.proguard {
                obfuscate.set(true)
            }
        }
    }
    ```
    {initial-collapse-state="collapsed" collapsible="true" collapsed-title="obfuscate.set(true)"}

* `optimize`는 ProGuard 최적화를 제어합니다. 최적화는 기본적으로 활성화되어 있습니다.
    ```kotlin
    compose.desktop {
        application {
            buildTypes.release.proguard {
                optimize.set(false)
            }
        }
    }
    ```
    {initial-collapse-state="collapsed" collapsible="true" collapsed-title="optimize.set(false)"}

* `joinOutputJars`는 단일 uber-JAR를 생성합니다. 기본적으로 ProGuard는 각 입력 `.jar`에 대해 별도의 `.jar` 파일을 생성합니다.
    ```kotlin
    compose.desktop {
        application {
            buildTypes.release.proguard {
                joinOutputJars.set(true)
            }
        }
    }
    ```
    {initial-collapse-state="collapsed" collapsible="true" collapsed-title="joinOutputJars.set(true)"}

* `version`은 특정 ProGuard 버전을 설정합니다. JDK 25에는 최소 ProGuard 7.8.0이 필요하며, 이는 Compose Multiplatform 1.12.0부터 기본값입니다.
  이전 버전의 Compose Multiplatform을 사용하고 JDK 25로 빌드하는 경우 이 속성을 `7.8.0`으로 명시적으로 설정하세요:
    ```kotlin
    compose.desktop {
        application {
            buildTypes.release.proguard {
                version.set("7.8.0")
            }
        }
    }
    ```
    {initial-collapse-state="collapsed" collapsible="true" collapsed-title='version.set("7.8.0")'}

ProGuard 규칙 및 구성 옵션의 전체 목록은 Guardsquare의 [ProGuard 설명서](https://www.guardsquare.com/manual/configuration/usage)를 참조하세요.

## 다음 단계 {id="what-s-next"}

[데스크톱 컴포넌트](https://github.com/JetBrains/compose-multiplatform/tree/master/tutorials#desktop)에 대한 튜토리얼을 살펴보세요.