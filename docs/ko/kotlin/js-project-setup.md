[//]: # (title: Kotlin/JS 프로젝트 설정)

Kotlin/JS 프로젝트는 빌드 시스템으로 Gradle을 사용합니다. 개발자가 Kotlin/JS 프로젝트를 쉽게 관리할 수 있도록, JavaScript 개발에 흔히 사용되는 일상적인 작업들을 자동화하는 도우미 태스크와 프로젝트 구성 도구를 함께 제공하는 `kotlin.multiplatform` Gradle 플러그인을 제공합니다.

이 플러그인은 [npm](https://www.npmjs.com/) 또는 [Yarn](https://yarnpkg.com/) 패키지 관리자를 사용하여 백그라운드에서 npm 의존성을 다운로드하고, [webpack](https://webpack.js.org/)을 사용하여 Kotlin 프로젝트로부터 JavaScript 번들을 빌드합니다. 의존성 관리 및 구성 조정은 대부분 Gradle 빌드 파일에서 직접 수행할 수 있으며, 완벽한 제어를 위해 자동으로 생성된 구성을 재정의하는 옵션도 제공합니다.

`build.gradle(.kts)` 파일에서 Gradle 프로젝트에 `org.jetbrains.kotlin.multiplatform` 플러그인을 수동으로 적용할 수 있습니다.

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    kotlin("multiplatform") version "%kotlinVersion%"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    id 'org.jetbrains.kotlin.multiplatform' version '%kotlinVersion%'
}
```

</tab>
</tabs>

Kotlin Multiplatform Gradle 플러그인을 사용하면 빌드 스크립트의 `kotlin {}` 블록에서 프로젝트의 다양한 측면을 관리할 수 있습니다.

```groovy
kotlin {
    // ...
}
```

`kotlin {}` 블록 내부에서 다음과 같은 항목들을 관리할 수 있습니다.

* [대상 실행 환경](#execution-environments): 브라우저 또는 Node.js 
* [ECMAScript 타깃 설정](#set-an-ecmascript-target): ES5, ES2015 또는 ES2020
* [출력 세분성 구성](#configure-output-granularity)
* [TypeScript 선언 파일 생성](#generation-of-typescript-declaration-files-d-ts)
* [프로젝트 의존성](#dependencies): Maven 및 npm
* [실행 구성](#run-task)
* [테스트 구성](#test-task)
* 브라우저 프로젝트를 위한 [번들링](#webpack-bundling) 및 [CSS 지원](#css)
* [대상 디렉터리](#distribution-target-directory) 및 [모듈 이름](#module-name)
* [프로젝트의 `package.json` 파일](#package-json-customization)

## 실행 환경 {id="execution-environments"}

Kotlin/JS 프로젝트는 두 가지 서로 다른 실행 환경을 타깃으로 삼을 수 있습니다. 

* 브라우저 내 클라이언트 측 스크립팅을 위한 브라우저(Browser)
* 브라우저 외부에서 JavaScript 코드를 실행하기 위한(예: 서버 측 스크립팅) [Node.js](https://nodejs.org/)

Kotlin/JS 프로젝트의 대상 실행 환경을 정의하려면 `js {}` 블록 안에 `browser {}` 또는 `nodejs {}`를 추가합니다.

```kotlin
kotlin {
    js {
        browser {
        }
        binaries.executable()
    }
}
```

`binaries.executable()` 지시문은 실행 가능한 `.js` 파일을 생성하도록 Kotlin 컴파일러에 명시적으로 지시합니다.
`binaries.executable()`을 생략하면 컴파일러는 Kotlin 내부 라이브러리 파일만 생성하므로, 다른 프로젝트에서 사용할 수는 있지만 자체적으로 실행할 수는 없습니다.

> 이 방식은 실행 파일을 생성하는 것보다 일반적으로 더 빠르며, 프로젝트의 리프(leaf) 모듈이 아닌 모듈을 다룰 때 유용한 최적화 방법이 될 수 있습니다.
>
{style="tip"}

Kotlin Multiplatform 플러그인은 선택된 환경에서 작동하도록 태스크들을 자동으로 구성합니다.
여기에는 애플리케이션을 실행하고 테스트하는 데 필요한 환경과 의존성을 다운로드하고 설치하는 작업이 포함됩니다.
이를 통해 개발자는 추가 구성 없이도 간단한 프로젝트를 빌드, 실행 및 테스트할 수 있습니다. 이미 설치된 환경을 사용하는 옵션도 제공됩니다. [사전 설치된 Node.js 사용 방법](#use-pre-installed-node-js)을 확인해 보세요.

## ECMAScript 타깃 설정 {id="set-an-ecmascript-target"}

Kotlin/JS는 ECMAScript 표준의 ES5, ES2015 및 ES2020 버전에 맞게 JavaScript를 생성할 수 있습니다. 대상 환경에서 지원하는 가장 최신 버전을 선택하세요.

* `es5`는 이전 JavaScript 환경과의 호환성을 제공하며 기본 타깃입니다.
* `es2015`는 다음을 포함한 ES2015 기능을 지원합니다.
    * 코드베이스를 단순화하고 유지보수성을 향상시키는 모듈.
    * OOP 원칙을 적용하여 더 깔끔하고 직관적인 코드를 작성할 수 있게 해주는 클래스.
    * 최종 번들 크기를 개선하고 디버깅을 돕는 [일시 중단 함수(suspend functions)](https://kotlinlang.org/docs/composing-suspending-functions.html) 컴파일용 제너레이터.
    * [JavaScript 코드 인라인화(JavaScript code inlining)](js-interop.md#inline-javascript).
* `es2020`은 지원되는 모든 ES2015 기능을 포함하며, 생성된 JavaScript 코드에서 컴파일러가 ECMAScript 2020 기능을 사용할 수 있도록 합니다. 예를 들어, Kotlin의 `Long` 값을 JavaScript의 `BigInt` 값으로 컴파일합니다.

ECMAScript 타깃을 구성하려면 `build.gradle(.kts)` 파일에서 `target` 프로퍼티를 설정합니다. 예를 들어, ES2020을 타깃으로 하려면 다음과 같이 설정합니다.

```kotlin
tasks.withType<KotlinJsCompile>().configureEach {
    compilerOptions {
        target = "es2020"
    }
}
```

[ES5](https://262.ecma-international.org/5.1/), [ES2015](https://262.ecma-international.org/6.0/), [ES2020](https://262.ecma-international.org/11.0/) 표준에 대해 자세히 알아보세요.

## 출력 세분성 구성 {id="configure-output-granularity"}

컴파일러가 프로젝트에서 `.js` 파일을 출력하는 방식을 선택할 수 있습니다.

* **모듈별 하나 (One per module)**: 기본적으로 JS 컴파일러는 컴파일 결과로 각 프로젝트 모듈마다 별도의 `.js` 파일을 출력합니다.
* **프로젝트별 하나 (One per project)**: `gradle.properties` 파일에 다음 라인을 추가하여 전체 프로젝트를 단일 `.js` 파일로 컴파일할 수 있습니다.

  ```properties
  # Default: per-module
  kotlin.js.ir.output.granularity=whole-program
  ```

* **파일별 하나 (One per file)**: 각 Kotlin 파일마다 하나(내보낸 선언이 포함된 경우 2개)의 JavaScript 파일을 생성하는 더 세분화된 출력을 설정할 수 있습니다. 파일별 컴파일 모드를 활성화하려면 다음을 수행합니다.
  1. 프로젝트에서 ES2015 기능을 지원하도록 `es2015` 또는 `es2020`을 [컴파일 타깃](#set-an-ecmascript-target)으로 설정합니다.
  2. `gradle.properties` 파일에 다음 라인을 추가합니다.
  
     ```properties
     # Default: per-module
     kotlin.js.ir.output.granularity=per-file
     ```

## TypeScript 선언 파일(`d.ts`) 생성 {id="generation-of-typescript-declaration-files-d-ts"}
<primary-label ref="experimental-opt-in"/>

Kotlin/JS 컴파일러는 Kotlin 코드로부터 TypeScript 정의(definitions)를 생성할 수 있습니다. 이러한 정의는 하이브리드 애플리케이션을 작업할 때 JavaScript 도구 및 IDE에서 다음과 같은 목적으로 사용될 수 있습니다.

* 자동 완성 제공
* 정적 분석기 지원
* JavaScript 및 TypeScript 프로젝트에 Kotlin 코드를 추가하는 작업 단순화

TypeScript 정의를 생성하는 것은 특히 [비즈니스 로직 공유 사용 사례](js-overview.md#use-cases-for-kotlin-js)에 유용합니다.

컴파일러는 [`@JsExport`](js-to-kotlin-interop.md#jsexport-annotation)로 표시된 모든 최상위 선언을 수집하여 `.d.ts` 파일에 TypeScript 정의를 자동으로 생성합니다.

TypeScript 정의를 생성하려면 Gradle 빌드 파일에서 명시적으로 구성해야 합니다.
`build.gradle.kts` 파일의 [`js {}` 블록](js-project-setup.md#execution-environments) 안에 `generateTypeScriptDefinitions()` 함수를 추가합니다.

```kotlin
kotlin {
    js {
        binaries.executable()
        browser {
        }
        generateTypeScriptDefinitions()
    }
}
```

생성된 정의는 해당 un-webpacked JavaScript 코드와 함께 `build/js/packages/<package_name>/kotlin` 디렉터리에서 찾을 수 있습니다.

## 의존성 {id="dependencies"}

의존성을 선언하려면 `build.gradle(.kts)` 파일의 `jsMain` 소스 세트 내에서 `dependencies {}` 블록을 사용합니다.

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets {
        jsMain {
            dependencies {
                implementation("org.example.myproject:1.1.0")
            }
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets {
        jsMain {
            dependencies {
                implementation 'org.example.myproject:1.1.0'
            }
        }
    }
}
```

</tab>
</tabs>

Kotlin/JS용 아티팩트를 포함하는 라이브러리만 의존성으로 사용할 수 있습니다. 의존성을 해결(resolve)하려면 `build.gradle(.kts)` 파일의 `repositories {}` 블록에 Gradle이 이를 검색할 저장소를 선언합니다. 예를 들면 다음과 같습니다.

```kotlin
repositories {
    mavenCentral()
}
```

추가하려는 라이브러리에 [npm 패키지](#npm-dependencies)에 대한 의존성이 있는 경우, Gradle은 이러한 전이 의존성(transitive dependencies)도 자동으로 해결합니다.

### Kotlin 표준 라이브러리 {id="kotlin-standard-libraries"}

[표준 라이브러리(standard library)](https://kotlinlang.org/api/latest/jvm/stdlib/index.html)에 대한 의존성은 자동으로 추가됩니다. 표준 라이브러리의 버전은 Kotlin Multiplatform 플러그인의 버전과 동일합니다.

멀티플랫폼 테스트에는 [`kotlin.test`](https://kotlinlang.org/api/latest/kotlin.test/) API를 사용할 수 있습니다. 멀티플랫폼 프로젝트를 생성할 때 `commonTest`에 단일 의존성을 선언하여 모든 소스 세트에 테스트 의존성을 추가할 수 있습니다.

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets {
        commonTest.dependencies {
            implementation(kotlin("test")) // 모든 플랫폼 의존성을 자동으로 가져옵니다.
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets {
        commonTest {
            dependencies {
                implementation kotlin("test") // 모든 플랫폼 의존성을 자동으로 가져옵니다.
            }
        }
    }
}
```

</tab>
</tabs>

### npm 의존성 {id="npm-dependencies"}

JavaScript 생태계에서 의존성을 관리하는 가장 일반적인 방법은 [npm](https://www.npmjs.com/)입니다.
npm은 JavaScript 모듈을 위한 가장 큰 공개 저장소를 제공합니다.

[Kotlin 2.5.0](#migrate-from-the-old-dsl)부터, Kotlin Multiplatform Gradle 플러그인은 소스 세트의 `dependencies {}` 블록에서 npm 의존성을 선언하기 위한 전용 DSL을 제공합니다.

일반 npm 의존성을 선언하려면 패키지 이름과 버전을 `npm()` 함수에 전달합니다. [npm의 semver 구문](https://docs.npmjs.com/about-semantic-versioning)을 기반으로 하나 이상의 버전 범위를 지정할 수 있습니다.

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets {
        jsMain.dependencies {
            npm("core-js", "^3.38.1")
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets {
        jsMain.dependencies {
            npm 'core-js', '^3.38.1'
        }
    }
}
```

</tab>
</tabs>

호출하는 함수에 따라 생성된 `package.json` 파일의 어떤 필드에 의존성이 추가되는지 결정됩니다. 다음 함수들은 npm 선언을 `package.json` 필드에 매핑합니다.

| 함수 | `package.json` 필드 | 설명 |
|------------------|-----------------------|-----------------------------------------------|
| `npm()` | `dependencies` | |
| `npmDev()` | `devDependencies` | |
| `npmOptional()` | `optionalDependencies` | |
| `npmPeer()` | `peerDependencies` | 파일 기반 의존성을 지원하지 않습니다. |

각 유형의 의존성이 어떤 상황에 가장 적합한지 자세히 알아보려면 공식 [npm `package.json` 문서](https://docs.npmjs.com/cli/v12/configuring-npm/package-json)를 참조하세요.

이 함수들은 지연 선언(lazy declaration)도 지원하며 `Provider<String>` 형태의 버전을 허용합니다. 로컬 패키지의 경우, `npm()`, `npmDev()`, `npmOptional()` 함수는 `File` 위치를 인수로 받을 수 있습니다.

> `npmDevDirectory()` 및 `npmOptionalDirectory()` 함수는 [실험적(Experimental)](components-stability.md#stability-levels-explained) 기능이므로 옵트인이 필요합니다. 이 함수들은 `Provider<Directory>` 위치만 허용합니다.
>
{style="warning"}

예를 들어, npm 의존성 버전에 Gradle 버전 카탈로그(Version Catalog)를 사용할 수 있습니다.

```toml
# gradle/libs.versions.toml
[versions]
npm-bundleAnalyzerVersion = "^1.0.0"
```

```kotlin
// build.gradle.kts
kotlin {
    sourceSets {
        jsMain.dependencies {
            npm("my-design-system", file("local-packages/my-design-system"))
            npmDev("webpack-bundle-analyzer", libs.versions.npm.bundleAnalyzerVersion)
        }
    }
}
```

기본적으로 플러그인은 npm 의존성을 다운로드하고 설치하기 위해 [Yarn](https://yarnpkg.com/lang/en/) 패키지 관리자의 독립적인 인스턴스를 사용합니다. 추가 구성 없이 즉시 작동하지만, [특정 요구에 맞게 조정](#yarn)할 수도 있습니다.

Yarn 대신 [npm](https://www.npmjs.com/) 패키지 관리자를 사용하여 의존성을 다운로드하고 설치하도록 플러그인을 설정할 수도 있습니다. 이 경우 플러그인은 `yarn.lock` 대신 `package-lock.json` 파일을 생성합니다. 패키지 관리자로 npm을 사용하려면 `gradle.properties` 파일에 다음 프로퍼티를 설정하세요.

```none
kotlin.js.yarn=false
```

> Yarn에서 npm으로 전환하기 전에 `./gradlew clean`을 실행하거나 프로젝트 루트의 `build/` 디렉터리를 수동으로 삭제하세요. 그렇지 않으면 npm이 남아 있는 `node_modules` 디렉터리를 기반으로 위치 종속적인 `package-lock.json` 파일을 생성하여 의존성 설치에 실패할 수 있습니다. 자세한 내용은 [KT-88943](https://youtrack.jetbrains.com/issue/KT-88943)을 참조하세요.
>
{style="warning"}

npm 의존성이 설치되면 [Kotlin에서 JS 호출하기](js-interop.md)에 설명된 대로 코드에서 해당 API를 사용할 수 있습니다.

#### 기존 DSL에서 마이그레이션 {id="migrate-from-the-old-dsl"}

npm 의존성을 위한 새 DSL은 Kotlin 2.5.0부터 사용할 수 있습니다. 빌드 스크립트에서 기존 DSL을 사용하고 있었다면 먼저 마이그레이션을 진행하세요.

1. `implementation`, `api`, `runtimeOnly`, `compileOnly`와 같은 지원 중단(deprecated)된 Gradle 구성 래퍼를 제거합니다.
   예: `implementation(npm("..."))` → `npm("...")`.

   구성 래퍼를 제거하는 IDE 퀵픽스 제안을 따를 수도 있습니다.
2. 지원 중단된 함수를 다음과 같이 업데이트합니다.

   | 지원 중단됨 | 새 DSL |
   |----------------|-----------------|
   | `devNpm()` | `npmDev()` |
   | `optionalNpm()` | `npmOptional()` |
   | `peerNpm()` | `npmPeer()` |

컴파일 과정에서는 `commonMain`, `webMain`, `jsMain` 등 사용하는 모든 소스 세트의 npm 선언을 수집합니다. `package.json` 필드에는 패키지가 한 번만 나열될 수 있으므로 플러그인은 중복 선언을 병합합니다.

* 동일한 선언은 중복 제거됩니다.
* `file:`, `git:` 또는 tarball URL과 같은 위치 지정자는 병합할 수 없습니다. 이 경우 플러그인은 모든 충돌과 해당 소스 세트를 단일 진단(diagnostic) 메시지로 보고합니다.

## run 태스크 {id="run-task"}

Kotlin Multiplatform Gradle 플러그인은 순수 Kotlin/JS 프로젝트를 추가 구성 없이 실행할 수 있는 `jsBrowserDevelopmentRun` 태스크를 제공합니다.

브라우저에서 Kotlin/JS 프로젝트를 실행할 때 이 태스크는 (Kotlin 멀티플랫폼 프로젝트에서도 사용할 수 있는) `browserDevelopmentRun` 태스크의 별칭(alias)입니다. 이 태스크는 JavaScript 아티팩트를 제공하기 위해 [webpack-dev-server](https://webpack.js.org/configuration/dev-server/)를 사용합니다.
서버가 실행되는 포트를 조정하는 등 `webpack-dev-server`에서 사용하는 구성을 커스터마이징하려면 [webpack 구성 파일](#webpack-bundling)을 사용하세요.

Node.js를 타깃으로 하는 Kotlin/JS 프로젝트를 실행하려면 `nodeRun` 태스크의 별칭인 `jsNodeDevelopmentRun` 태스크를 사용합니다.

프로젝트를 실행하려면 표준 수명 주기 태스크인 `jsBrowserDevelopmentRun` 태스크 또는 해당 별칭을 실행합니다.

```bash
./gradlew jsBrowserDevelopmentRun
```

소스 파일을 변경한 후 애플리케이션의 재빌드를 자동으로 트리거하려면 Gradle의 [연속 빌드(continuous build)](https://docs.gradle.org/current/userguide/command_line_interface.html#sec:continuous_build) 기능을 사용하세요.

```bash
./gradlew jsBrowserDevelopmentRun --continuous
```

또는

```bash
./gradlew jsBrowserDevelopmentRun -t
```

프로젝트 빌드가 성공하면 `webpack-dev-server`가 브라우저 페이지를 자동으로 새로고침합니다.

## test 태스크 {id="test-task"}

Kotlin Multiplatform Gradle 플러그인은 프로젝트를 위한 테스트 인프라를 자동으로 설정합니다. 필요한 테스트 러너 및 기타 의존성을 다운로드하고 설치합니다.

브라우저 프로젝트의 경우 [Karma](#karma) 테스트 러너와 새로운 [브라우저 테스트용 DSL](#dsl-for-browser-testing) 중에서 선택할 수 있습니다.
Node.js 프로젝트의 경우 [Mocha](#node-js) 테스트 프레임워크를 사용할 수 있습니다.

또한 플러그인은 다음과 같은 유용한 테스트 기능을 제공합니다.

* 소스 맵(Source map) 생성
* 테스트 보고서 생성
* 콘솔에 테스트 실행 결과 표시

### Karma {id="karma"}

> Karma 프로젝트는 [지원 중단(deprecated)](https://github.com/karma-runner/karma#karma)되었습니다. 새로운 기능이나 버그 수정은 기대하기 어렵습니다. 브라우저 테스트를 위한 대안으로 새로운 [브라우저 테스트용 DSL](#dsl-for-browser-testing)을 사용해 보세요.
> 
{style="warning"}

[Karma](https://karma-runner.github.io/) 테스트 러너를 구성하려면 `build.gradle(.kts)` 파일의 브라우저 `testTask` 내에 `useKarma {}` 블록을 추가합니다. 예를 들어, 특정 브라우저에 대해 테스트를 실행하려면 다음과 같이 설정합니다.

```kotlin
kotlin {
    js {
        browser {
            testTask {
                useKarma {
                    useIe()
                    useSafari()
                    useFirefox()
                    useChrome()
                    useChromeCanary()
                    useChromeHeadless()
                    usePhantomJS()
                    useOpera()
                }
            }
        }
        binaries.executable()
        // ...
    }
}
```

또는 `gradle.properties` 파일에 브라우저용 테스트 타깃을 추가할 수도 있습니다.

```text
kotlin.js.browser.karma.browsers=firefox,safari
```

이를 통해 모든 모듈에 대한 브라우저 목록을 정의한 다음, 특정 모듈의 빌드 파일에서 특정 브라우저를 추가할 수 있습니다.

Kotlin Multiplatform Gradle 플러그인은 빌드 시점에 `build/js/packages/projectName-test/karma.conf.js` 위치에 Karma 구성 파일을 자동으로 생성합니다. 이 파일에는 빌드 파일의 `useKarma {}` 블록에서 설정한 내용이 포함됩니다.

프로젝트 루트의 `karma.config.d` 디렉터리 안에 추가 구성 파일을 배치할 수도 있습니다. 이 디렉터리에 있는 모든 `.js` 구성 파일은 빌드 시점에 자동으로 감지되어 생성된 `karma.conf.js`에 병합됩니다.

Karma 구성에 대한 자세한 내용은 [Karma 설명서](https://karma-runner.github.io/6.4/config/configuration-file.html)를 참조하세요.

### 브라우저 테스트용 DSL {id="dsl-for-browser-testing"}
<primary-label ref="experimental-opt-in"/>

Kotlin은 브라우저 환경에서 Kotlin/JS 테스트를 실행하기 위한 실험적 DSL을 제공합니다. 이는 기술에 구애받지 않도록(technology-agnostic) 설계되었습니다.
현재 구현은 내부적으로 다음 도구들을 사용합니다.

* [Playwright](https://playwright.dev/): Chromium, Firefox, WebKit(Safari) 브라우저 엔진을 지원하는 브라우저 드라이버 및 배포 관리자 역할을 합니다.
* [Mocha](https://mochajs.org/): 테스트 러너 역할을 합니다.
* [webpack](https://webpack.js.org/): 번들러 역할을 합니다([향후 릴리스](https://youtrack.jetbrains.com/issue/KT-48308/)에서 [Vite](https://vite.dev/)로 대체될 예정입니다).

브라우저 테스트를 위한 새 DSL을 사용해 보려면 Kotlin/JS 타깃의 `browser {}` 내에 옵트인 `test {}` 블록을 추가합니다.

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalJsTestDsl
import kotlin.time.Duration.Companion.seconds

kotlin {
    js {
        browser {
            @OptIn(ExperimentalJsTestDsl::class)
            test {
                // kotlin.Duration을 사용하여 모든 러너의 기본 제한 시간(timeout)을 구성합니다.
                timeout = 30.seconds
                // Gradle provider를 사용하여 헤드리스 모드를 구성합니다.
                headless = providers
                    .environmentVariable("IS_IN_CI")
                    .map { it.toBoolean() }
                    .orElse(false)
                // 커스텀 Chromium 러너를 활성화하고 구성합니다.
                chromium("chromium-no-webgl2") {
                    // 이 러너의 기본 제한 시간을 재정의합니다.
                    timeout = 10.seconds

                    // Chromium 전용 추가 실행 인수
                    launchArgs.add("--disable-webgl2")
                }
                // Firefox 러너 활성화
                firefox()
                // WebKit(Safari) 테스트 러너 활성화
                webkit()
                // 커스텀 WebKit 러너 활성화 및 구성
                webkit("headful") {
                    headless = false
                }
            }
        }
    }
}
```

브라우저 테스트를 위한 새 DSL 구성에 대한 자세한 내용은 [Kotlin/JS에서 테스트 실행](js-running-tests.md#advanced-configuration)을 참조하세요.

### Node.js {id="node-js-test-task"}

Node.js 프로젝트의 경우, Kotlin Multiplatform Gradle 플러그인은 [Mocha](https://mochajs.org/) 테스트 프레임워크를 자동으로 설정합니다.

Node.js 테스트 러너에서 사용하는 환경 변수를 지정하려면(예: 외부 정보를 테스트에 전달하거나 패키지 해석을 미세 조정하기 위해) 빌드 파일의 `testTask {}` 블록 내에서 키-값 쌍과 함께 `environment()` 함수를 사용합니다.

```kotlin
kotlin {
    js {
        nodejs {
            testTask {
                environment("key", "value")
            }
        }
    }
}
```

### 테스트 실행 {id="run-tests"}

기본적으로 Kotlin Multiplatform Gradle 플러그인은 [Headless Chrome](https://chromium.googlesource.com/chromium/src/+/lkgr/headless/README.md)을 사용하여 브라우저 테스트를 실행합니다. 플러그인에는 브라우저가 번들로 제공되지 않으며, 테스트 러너는 누락된 브라우저를 서로 다르게 처리합니다.

* [Karma](#karma)의 경우, 플러그인이 테스트 실행에 사용할 수 있도록 다른 모든 브라우저가 컴퓨터에 미리 설치되어 있어야 합니다. 지속적 통합(CI) 서버에서 Kotlin/JS 테스트를 실행하는 경우, 테스트 대상 브라우저가 해당 서버에도 설치되어 있는지 확인하세요.
* 새로운 [브라우저 테스트용 DSL](#dsl-for-browser-testing)의 경우, 플러그인은 [`playwright install`](https://playwright.dev/docs/browsers#install-browsers) 명령을 사용하여 처음 실행할 때 필요한 브라우저를 설치합니다. Playwright가 이러한 브라우저의 위치를 관리하므로 로컬에 설치된 브라우저를 사용하지 않습니다.

테스트를 실행하려면 표준 수명 주기 태스크인 `check`를 실행합니다.

```bash
./gradlew check
```

테스트를 건너뛰려면 빌드 파일의 `testTask {}` 블록에서 테스트를 비활성화합니다.

```kotlin
kotlin {
    js {
        browser {
            testTask {
                enabled.set(false)
            }
        }
        binaries.executable()
        // ...
    }
}
```

## webpack 번들링 {id="webpack-bundling"}

브라우저 타깃의 경우, Kotlin Multiplatform Gradle 플러그인은 널리 알려진 [webpack](https://webpack.js.org/) 모듈 번들러를 사용합니다.

### webpack 태스크 {id="webpack-task"}

가장 일반적인 webpack 조정은 Gradle 빌드 파일의 `kotlin.js.browser.webpackTask {}` 구성 블록을 통해 직접 수행할 수 있습니다.
* `mainOutputFileName` − webpack으로 묶인 출력 파일의 이름입니다. webpack 태스크를 실행한 후 `<projectDir>/build/kotlin-webpack/<targetName>/<binaryName>`에 생성됩니다. 기본값은 프로젝트 이름입니다.
* `output.libraryTarget` − webpack으로 묶인 출력의 모듈 시스템입니다. [Kotlin/JS 프로젝트에서 사용 가능한 모듈 시스템](js-modules.md)에 대해 자세히 알아보세요. 기본값은 `umd`입니다.
  
```groovy
webpackTask {
    mainOutputFileName = "mycustomfilename.js"
    output.libraryTarget = "commonjs2"
}
```

또한 `commonWebpackConfig {}` 블록에서 번들링, 실행 및 테스트 태스크에 사용할 공통 webpack 설정을 구성할 수도 있습니다.

### webpack 구성 파일 {id="webpack-configuration-file"}

Kotlin Multiplatform Gradle 플러그인은 빌드 시점에 표준 webpack 구성 파일을 자동으로 생성합니다. 이 파일은 `build/js/packages/projectName/webpack.config.js`에 위치합니다.

webpack 구성을 추가로 조정하려면 프로젝트 루트의 `webpack.config.d`라는 디렉터리 안에 추가 구성 파일을 배치하세요. 프로젝트를 빌드할 때 모든 `.js` 구성 파일이 `build/js/packages/projectName/webpack.config.js` 파일에 자동으로 병합됩니다.
예를 들어, 새로운 [webpack 로더](https://webpack.js.org/loaders/)를 추가하려면 `webpack.config.d` 디렉터리 내의 `.js` 파일에 다음 내용을 추가합니다.

> 이 경우 구성 객체는 전역 객체인 `config`입니다. 스크립트에서 이를 수정해야 합니다.
>
{style="note"}

```groovy
config.module.rules.push({
    test: /\.extension$/,
    loader: 'loader-name'
});
```

모든 webpack 구성 기능은 webpack [공식 문서](https://webpack.js.org/concepts/configuration/)에 잘 설명되어 있습니다.

### 실행 파일 빌드 {id="building-executables"}

webpack을 통해 실행 가능한 JavaScript 아티팩트를 빌드하기 위해 Kotlin Multiplatform Gradle 플러그인에는 `jsBrowserDevelopmentWebpack` 및 `jsBrowserProductionWebpack` Gradle 태스크가 포함되어 있습니다.

* `jsBrowserDevelopmentWebpack`은 개발용 아티팩트를 생성합니다. 파일 크기는 더 크지만 생성하는 데 걸리는 시간이 적습니다. 따라서 활발히 개발을 진행하는 중에는 `jsBrowserDevelopmentWebpack` 태스크를 사용하세요.
* `jsBrowserProductionWebpack`은 생성된 아티팩트에 데드 코드 제거(dead code elimination)를 적용하고 결과 JavaScript 파일을 압축(minify)합니다. 시간이 더 오래 걸리지만 크기가 더 작은 실행 파일이 생성됩니다. 따라서 상용 배포용 프로젝트를 준비할 때는 `jsBrowserProductionWebpack` 태스크를 사용하세요.
 
 개발 또는 프로덕션을 위한 각각의 아티팩트를 얻으려면 이 태스크 중 하나를 실행하세요. 생성된 파일은 [달리 지정되지 않은 한](#distribution-target-directory) `build/kotlin-webpack`에서 확인할 수 있습니다.

```bash
./gradlew jsBrowserProductionWebpack
```

이 태스크들은 타깃이 (`binaries.executable()`을 통해) 실행 파일을 생성하도록 구성된 경우에만 사용할 수 있습니다.

`build/dist/<targetName>/<binaryName>` 디렉터리에 배포판을 생성하려면 대신 `jsBrowserDistribution` 태스크를 실행하세요.

```bash
./gradlew jsBrowserDistribution
```

이 태스크는 프로젝트 리소스가 포함된 즉시 사용 가능한 배포판을 생성합니다.

## CSS {id="css"}

Kotlin Multiplatform Gradle 플러그인은 webpack의 [CSS](https://webpack.js.org/loaders/css-loader/) 및 [style](https://webpack.js.org/loaders/style-loader/) 로더에 대한 지원도 제공합니다. 프로젝트를 빌드하는 데 사용되는 [webpack 구성 파일](#webpack-bundling)을 직접 수정하여 모든 옵션을 변경할 수도 있지만, 가장 일반적으로 사용되는 설정은 `build.gradle(.kts)` 파일에서 직접 구성할 수 있습니다.

프로젝트에서 CSS 지원을 켜려면 Gradle 빌드 파일의 `commonWebpackConfig {}` 블록에서 `cssSupport.enabled` 옵션을 설정합니다. 이 구성은 마법사를 사용하여 새 프로젝트를 생성할 때 기본적으로 활성화되어 있습니다.

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
browser {
    commonWebpackConfig {
        cssSupport {
            enabled.set(true)
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
browser {
    commonWebpackConfig {
        cssSupport {
            it.enabled = true
        }
    }
}
```

</tab>
</tabs>

또는 `webpackTask {}`, `runTask {}`, `testTask {}`에 대해 독립적으로 CSS 지원을 추가할 수도 있습니다.

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
browser {
    webpackTask {
        cssSupport {
            enabled.set(true)
        }
    }
    runTask {
        cssSupport {
            enabled.set(true)
        }
    }
    testTask {
        useKarma {
            // ...
            webpackConfig.cssSupport {
                enabled.set(true)
            }
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
browser {
    webpackTask {
        cssSupport {
            it.enabled = true
        }
    }
    runTask {
        cssSupport {
            it.enabled = true
        }
    }
    testTask {
        useKarma {
            // ...
            webpackConfig.cssSupport {
                it.enabled = true
            }
        }
    }
}
```

</tab>
</tabs>

프로젝트에서 CSS 지원을 활성화하면 구성되지 않은 프로젝트에서 스타일시트를 사용하려고 할 때 발생하는 일반적인 오류(예: `Module parse failed: Unexpected character '@' (14:0)`)를 방지하는 데 도움이 됩니다.

`cssSupport.mode`를 사용하여 감지된 CSS의 처리 방식을 지정할 수 있습니다. 다음과 같은 값을 사용할 수 있습니다.

* `"inline"` (기본값): 스타일이 전역 `<style>` 태그에 추가됩니다.
* `"extract"`: 스타일이 별도의 파일로 추출됩니다. 그런 다음 HTML 페이지에서 이를 포함할 수 있습니다.
* `"import"`: 스타일이 문자열로 처리됩니다. 코드에서 CSS에 액세스해야 하는 경우(예: `val styles = require("main.css")`) 유용할 수 있습니다.

동일한 프로젝트에서 서로 다른 모드를 사용하려면 `cssSupport.rules`를 사용하세요. 여기에서 모드뿐만 아니라 [include](https://webpack.js.org/configuration/module/#ruleinclude) 및 [exclude](https://webpack.js.org/configuration/module/#ruleexclude) 패턴을 정의하는 `KotlinWebpackCssRules` 목록을 지정할 수 있습니다.

## Node.js {id="node-js"}

Node.js를 타깃으로 하는 Kotlin/JS 프로젝트의 경우, 플러그인이 호스트에 Node.js 환경을 자동으로 다운로드하고 설치합니다. 이미 보유하고 있는 기존 Node.js 인스턴스를 사용할 수도 있습니다.

각 서브프로젝트별로 Node.js 설정을 구성하거나 프로젝트 전체에 대해 일괄 설정할 수 있습니다. 빌드 전체에 적용되는 대안에 대해서는 [Node.js 툴체인 프로비저닝](#node-js-toolchain-provisioning)을 참조하세요.

### 사전 설치된 Node.js 사용 {id="use-pre-installed-node-js"}

Kotlin/JS 프로젝트를 빌드하는 호스트에 Node.js가 이미 설치되어 있는 경우, 자체 Node.js 인스턴스를 설치하는 대신 이를 사용하도록 Kotlin Multiplatform Gradle 플러그인을 구성할 수 있습니다.

기본 루트 프로젝트 설정에서 사전 설치된 Node.js 인스턴스를 사용하려면 `build.gradle(.kts)` 파일에 다음 라인을 추가합니다.

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
project.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin> {
    // 기본 동작으로 설정하려면 `true`로 지정
    project.the<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec>().download = false
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
project.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin) {
    // 기본 동작으로 설정하려면 `true`로 지정
    project.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec).download = false
}
```

</tab>
</tabs>

기본 루트 프로젝트 설정에 대한 대안으로 새로운 Node.js 툴체인을 사용할 수 있습니다.

### Node.js 툴체인 프로비저닝 {id="node-js-toolchain-provisioning"}
<primary-label ref="experimental-opt-in"/>

Node.js 툴체인은 전체 빌드에서 공유되는 Gradle 빌드 서비스에서 실행됩니다. 새로운 툴체인은 다음과 같은 특징을 가집니다.

* Gradle 저장소를 구성하지 않고도 [공식 Node.js 웹사이트](https://nodejs.org/dist)에서 직접 Node.js 배포판을 다운로드합니다.
* 기본적으로 Kotlin 사용자 홈 디렉터리인 `~/.kotlin/toolchains/nodejs`에 배포판을 설치합니다. 각 배포판은 버전 및 플랫폼별로 한 번만 다운로드됩니다. 머신의 모든 빌드(병렬로 실행되는 빌드 포함)가 동일한 배포판을 재사용합니다.
* 태스크에 Node.js 실행 파일이 필요한 경우에만 설치를 설정합니다.

툴체인을 활성화하려면 `settings.gradle.kts` 파일에 `org.jetbrains.kotlin.ecosystem` 설정 플러그인을 적용하고 툴체인 서비스를 명시적으로 등록합니다.

Node.js 툴체인 DSL은 [실험적(Experimental)](components-stability.md#stability-levels-explained) 기능이므로 `@OptIn(ExperimentalNodeJsToolchainDsl::class)`로 옵트인해야 합니다.

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl

plugins {
    id("org.jetbrains.kotlin.ecosystem") version "%kotlinVersion%"
}

@OptIn(ExperimentalNodeJsToolchainDsl::class)
kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService { } // 기본 다운로드 기반 서비스 활성화
        }
    }
}
```

또는 `gradle.properties` 파일에서 `kotlin.js.nodeJsToolchainMode=download` 프로퍼티를 사용하여 기본 Node.js 툴체인 서비스를 활성화하고 등록할 수도 있습니다. 둘 다 적용된 경우 DSL 구성이 우선권을 갖습니다.

사용자 정의 미러에서 Node.js를 다운로드하려면 `downloadBaseUrl` 프로퍼티를 구성합니다.

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl

@OptIn(ExperimentalNodeJsToolchainDsl::class)
kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService {
                downloadBaseUrl = "https://my.mirror.example.com/nodejs/dist"
            }
        }
    }
}
```

오프라인 또는 에어갭(air-gapped) 빌드 환경 등 호스트에 이미 설치된 Node.js 인스턴스를 사용하려면 사전 설치된 툴체인 서비스를 선택합니다. 명시적인 경로를 설정하지 않으면 플러그인은 `PATH`의 `node`를 사용합니다.

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl
import org.jetbrains.kotlin.gradle.dsl.toolchain.nodejs.PreInstalledNodeJsToolchainService

@OptIn(ExperimentalNodeJsToolchainDsl::class)
kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService(PreInstalledNodeJsToolchainService::class) {
                nodeJsExecutable = "/usr/local/bin/node"
            }
        }
    }
}
```

툴체인 구성은 빌드 전체 단위로만 적용 가능하므로 서브프로젝트에서 상충하는 툴체인 옵션을 선언할 수 없습니다. 이전에 임시 방편으로 `repositoriesMode = PREFER_SETTINGS`를 사용하여 Ivy 저장소를 수동으로 선언했다면 이를 제거할 수 있습니다.

툴체인을 활성화하기 전까지 프로젝트는 계속해서 [기본 루트 프로젝트 설정](#node-js)을 사용합니다.
`version` 및 `download = false`와 같은 `NodeJsEnvSpec` 설정은 Kotlin/JS 및 Kotlin/Wasm 타깃에서 계속 작동합니다.

### Node.js 버전 변경 {id="change-node-js-version"}

현재 기본 Node.js 버전은 `%defaultNodeJsVersion%`입니다. 빌드 전체에 대해 이를 변경하려면 `gradle.properties` 파일에 다음 프로퍼티를 추가합니다.

```properties
kotlin.defaultNodeJsVersion=26.2.0
```

이 프로퍼티는 [Node.js 툴체인](#node-js-toolchain-provisioning)과 [기본 루트 프로젝트 설정](#node-js) 모두에 적용됩니다.

기본 루트 프로젝트 설정을 사용 중이고 특정 서브프로젝트에 다른 버전이 필요한 경우, 해당 서브프로젝트의 `build.gradle(.kts)` 파일에 다음 라인을 추가합니다. 예를 들면 다음과 같습니다.

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
project.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin> {
    project.the<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec>().version = "26.2.0"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
project.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin) {
    project.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec).version = "26.2.0"
}
```

</tab>
</tabs>

Node.js 툴체인은 `NodeJsEnvSpec.version` 설정을 무시합니다.

## Yarn {id="yarn"}

기본적으로 플러그인은 빌드 시점에 선언된 의존성을 다운로드하고 설치하기 위해 자체적인 [Yarn](https://yarnpkg.com/lang/en/) 패키지 관리자 인스턴스를 관리합니다. 추가 구성 없이 즉시 작동하지만, 세부 설정을 조정하거나 호스트에 이미 설치된 Yarn을 사용할 수도 있습니다.

### 추가 Yarn 기능: .yarnrc {id="additional-yarn-features-yarnrc"}

추가 Yarn 기능을 구성하려면 프로젝트 루트에 `.yarnrc` 파일을 배치하세요.
빌드 시점에 자동으로 감지됩니다.

예를 들어, npm 패키지에 커스텀 레지스트리를 사용하려면 프로젝트 루트에 있는 `.yarnrc` 파일에 다음 라인을 추가합니다.

```text
registry "http://my.registry/api/npm/"
```

`.yarnrc`에 대한 자세한 내용은 [공식 Yarn 문서](https://classic.yarnpkg.com/en/docs/yarnrc/)를 참조하세요.

### 사전 설치된 Yarn 사용 {id="use-pre-installed-yarn"}

Kotlin/JS 프로젝트를 빌드하는 호스트에 Yarn이 이미 설치되어 있는 경우, 자체 Yarn 인스턴스를 설치하는 대신 이를 사용하도록 Kotlin Multiplatform Gradle 플러그인을 구성할 수 있습니다.

사전 설치된 Yarn 인스턴스를 사용하려면 `build.gradle(.kts)`에 다음 라인을 추가합니다.

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
rootProject.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin> {
    rootProject.the<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootEnvSpec>().download = false
    // 기본 동작으로 설정하려면 "true"로 지정
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
rootProject.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin) {
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootEnvSpec).download = false
}
 
```

</tab>
</tabs>

### kotlin-js-store를 통한 버전 잠금 {id="version-locking-via-kotlin-js-store"}

프로젝트 루트의 `kotlin-js-store` 디렉터리는 버전 잠금(version locking)에 필요한 `yarn.lock` 파일을 보관하기 위해 Kotlin Multiplatform Gradle 플러그인에 의해 자동으로 생성됩니다. 락파일은 온전히 Yarn 플러그인에 의해 관리되며, `kotlinNpmInstall` Gradle 태스크가 실행되는 동안 업데이트됩니다.

[권장 사항](https://classic.yarnpkg.com/blog/2016/11/24/lockfiles-for-all/)에 따라 `kotlin-js-store` 및 그 내용을 버전 관리 시스템에 커밋하세요. 이렇게 하면 모든 머신에서 애플리케이션이 정확히 동일한 의존성 트리로 빌드되도록 보장할 수 있습니다.

필요한 경우 `build.gradle(.kts)`에서 디렉터리와 락파일 이름을 모두 변경할 수 있습니다.

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
rootProject.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin> {
    rootProject.the<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension>().lockFileDirectory =
        project.rootDir.resolve("my-kotlin-js-store")
    rootProject.the<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension>().lockFileName = "my-yarn.lock"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
rootProject.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin) {
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).lockFileDirectory =
        file("my-kotlin-js-store")
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).lockFileName = 'my-yarn.lock'
}
```

</tab>
</tabs>

> 락파일의 이름을 변경하면 의존성 검사 도구에서 해당 파일을 더 이상 인식하지 못할 수 있습니다.
> 
{style="warning"}

`yarn.lock`에 대한 자세한 내용은 [공식 Yarn 설명서](https://classic.yarnpkg.com/lang/en/docs/yarn-lock/)를 참조하세요.

### yarn.lock 업데이트 알림 {id="reporting-that-yarn-lock-has-been-updated"}

Kotlin/JS는 `yarn.lock` 파일이 업데이트되었을 때 이를 알려줄 수 있는 Gradle 설정을 제공합니다.
CI 빌드 프로세스 중에 `yarn.lock`이 모르게 변경되었는지 확인하고 싶을 때 이 설정을 사용할 수 있습니다.

* `YarnLockMismatchReport`: `yarn.lock` 파일에 대한 변경 사항이 보고되는 방식을 지정합니다. 다음 값 중 하나를 사용할 수 있습니다.
    * `FAIL`: 해당 Gradle 태스크를 실패 처리합니다. 기본값입니다.
    * `WARNING`: 경고 로그에 변경 사항에 대한 정보를 기록합니다.
    * `NONE`: 보고를 비활성화합니다.
* `reportNewYarnLock`: 최근에 새로 생성된 `yarn.lock` 파일에 대해 명시적으로 보고합니다. 기본적으로 이 옵션은 비활성화되어 있습니다. 첫 시작 시 새로운 `yarn.lock` 파일이 생성되는 것이 일반적이기 때문입니다. 이 옵션을 사용하여 파일이 저장소에 커밋되었는지 확인할 수 있습니다.
* `yarnLockAutoReplace`: Gradle 태스크가 실행될 때마다 `yarn.lock`을 자동으로 교체합니다.

이러한 옵션을 사용하려면 `build.gradle(.kts)`를 다음과 같이 업데이트하세요.

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.targets.js.yarn.YarnLockMismatchReport
import org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension

rootProject.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin> {
    rootProject.the<YarnRootExtension>().yarnLockMismatchReport =
        YarnLockMismatchReport.WARNING // NONE | FAIL
    rootProject.the<YarnRootExtension>().reportNewYarnLock = false // true
    rootProject.the<YarnRootExtension>().yarnLockAutoReplace = false // true
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
import org.jetbrains.kotlin.gradle.targets.js.yarn.YarnLockMismatchReport
import org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension

rootProject.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin) {
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).yarnLockMismatchReport =
        YarnLockMismatchReport.WARNING // NONE | FAIL
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).reportNewYarnLock = false // true
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).yarnLockAutoReplace = false // true
}
```

</tab>
</tabs>

### 기본적으로 --ignore-scripts로 npm 의존성 설치 {id="installing-npm-dependencies-with-ignore-scripts-by-default"}

침해된 npm 패키지의 악성 코드가 실행될 가능성을 줄이기 위해, Kotlin Multiplatform Gradle 플러그인은 기본적으로 npm 의존성을 설치하는 동안 [수명 주기 스크립트(lifecycle scripts)](https://docs.npmjs.com/cli/v8/using-npm/scripts#life-cycle-scripts)의 실행을 방지합니다.

`build.gradle(.kts)`에 다음 라인을 추가하여 수명 주기 스크립트 실행을 명시적으로 활성화할 수 있습니다.

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
rootProject.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin> { 
    rootProject.the<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension>().ignoreScripts = false
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
rootProject.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin) {
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).ignoreScripts = false
}
```

</tab>
</tabs>

## 배포 대상 디렉터리 {id="distribution-target-directory"}

기본적으로 Kotlin/JS 프로젝트 빌드 결과는 프로젝트 루트 내의 `/build/dist/<targetName>/<binaryName>` 디렉터리에 위치합니다.

프로젝트 배포 파일의 다른 위치를 설정하려면 빌드 스크립트의 `browser {}` 블록 안에 `distribution {}` 블록을 추가하고 `set()` 메서드를 사용하여 `outputDirectory` 프로퍼티에 값을 할당합니다.
프로젝트 빌드 태스크를 실행하면 Gradle은 출력 번들을 프로젝트 리소스와 함께 이 위치에 저장합니다.

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    js {
        browser {
            distribution {
                outputDirectory.set(projectDir.resolve("output"))
            }
        }
        binaries.executable()
        // ...
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    js {
        browser {
            distribution {
                outputDirectory = file("$projectDir/output")
            }
        }
        binaries.executable()
        // ...
    }
}
```

</tab>
</tabs>

## 모듈 이름 {id="module-name"}

해당 `.js` 및 `.d.ts` 파일을 포함하여 (`build/js/packages/myModuleName`에 생성되는) JavaScript _모듈_의 이름을 조정하려면 `outputModuleName` 옵션을 사용합니다.

```kotlin
kotlin {
    js {
        outputModuleName = "myModuleName"
    }
}
```

이 설정은 `build/dist`의 webpack 출력물에는 영향을 미치지 않습니다.

## package.json 커스터마이징 {id="package-json-customization"}

`package.json` 파일은 JavaScript 패키지의 메타데이터를 담고 있습니다. npm과 같은 널리 사용되는 패키지 레지스트리에서는 게시되는 모든 패키지에 이 파일이 포함되어 있어야 합니다. 레지스트리는 이 파일을 사용하여 패키지 게시를 추적하고 관리합니다.  

Kotlin Multiplatform Gradle 플러그인은 빌드 시점에 Kotlin/JS 프로젝트용 `package.json`을 자동으로 생성합니다. 기본적으로 이 파일에는 이름, 버전, 라이선스, 의존성 및 기타 몇 가지 패키지 속성과 같은 필수 데이터가 포함됩니다.

기본 패키지 속성 외에도, `package.json`은 실행 가능한 스크립트를 식별하는 등 JavaScript 프로젝트가 동작하는 방식을 정의할 수 있습니다.

Gradle DSL을 통해 프로젝트의 `package.json`에 커스텀 항목을 추가할 수 있습니다. `package.json`에 커스텀 필드를 추가하려면 컴파일의 `packageJson` 블록에서 `customField()` 함수를 사용합니다.

```kotlin
kotlin {
    js {
        compilations["main"].packageJson {
            customField("hello", mapOf("one" to 1, "two" to 2))
        }
    }
}
```

프로젝트를 빌드하면 이 코드는 `package.json` 파일에 다음 블록을 추가합니다.

```json
"hello": {
    "one": 1,
    "two": 2
}
```

npm 레지스트리를 위한 `package.json` 파일 작성에 대한 자세한 내용은 [npm 문서](https://docs.npmjs.com/cli/v12/configuring-npm/package-json)를 참조하세요.