[//]: # (title: Kotlin 1.8.0의 새로운 기능)

<web-summary>새로운 언어 기능, Kotlin Multiplatform, JVM, Native, JS 업데이트 및 Gradle과 Maven용 빌드 도구 지원을 다루는 Kotlin 1.8.0 릴리스 노트를 확인해 보세요.</web-summary>

_[출시일: 2022년 12월 28일](releases.md#release-history)_

Kotlin 1.8.0이 릴리스되었습니다. 주요 특징은 다음과 같습니다.

* [JVM용 새로운 실험적 함수: 디렉터리 콘텐츠를 재귀적으로 복사하거나 삭제](#recursive-copying-or-deletion-of-directories)
* [kotlin-reflect 성능 향상](#improved-kotlin-reflect-performance)
* [더 나은 디버깅 환경을 위한 새로운 -Xdebug 컴파일러 옵션](#a-new-compiler-option-for-disabling-optimizations)
* [`kotlin-stdlib-jdk7` 및 `kotlin-stdlib-jdk8`이 `kotlin-stdlib`에 통합됨](#updated-jvm-compilation-target)
* [Objective-C/Swift 상호 운용성 개선](#improved-objective-c-swift-interoperability)
* [Gradle 7.3과의 호환성](#gradle)

> Kotlin 릴리스 주기에 대한 자세한 내용은 [Kotlin 릴리스 프로세스](releases.md)를 참조하세요.
>
{style="tip"}

## IDE 지원 {id="ide-support"}

1.8.0을 지원하는 Kotlin 플러그인은 다음 환경에서 사용할 수 있습니다.

| IDE            | 지원되는 버전                      |
|----------------|------------------------------------|
| IntelliJ IDEA  | 2021.3, 2022.1, 2022.2             |
| Android Studio | Electric Eel (221), Flamingo (222) |

> IntelliJ IDEA 2022.3에서는 IDE 플러그인을 업데이트하지 않고도 프로젝트를 Kotlin 1.8.0으로 업데이트할 수 있습니다.
>
> IntelliJ IDEA 2022.3에서 기존 프로젝트를 Kotlin 1.8.0으로 마이그레이션하려면 Kotlin 버전을 `1.8.0`으로 변경하고 Gradle 또는 Maven 프로젝트를 다시 임포트하세요.
>
{style="note"}

## Kotlin/JVM {id="kotlin-jvm"}

1.8.0 버전부터 컴파일러는 JVM 19에 해당하는 바이트코드 버전을 갖는 클래스를 생성할 수 있습니다.
새로운 언어 버전에는 다음 내용도 포함되어 있습니다.

* [JVM 어노테이션 타깃 생성을 비활성화하는 컴파일러 옵션](#ability-to-not-generate-type-use-and-type-parameter-annotation-targets)
* [최적화를 비활성화하는 새로운 `-Xdebug` 컴파일러 옵션](#a-new-compiler-option-for-disabling-optimizations)
* [구형 백엔드 제거](#removal-of-the-old-backend)
* [Lombok의 @Builder 어노테이션 지원](#support-for-lombok-s-builder-annotation)

### TYPE_USE 및 TYPE_PARAMETER 어노테이션 타깃을 생성하지 않는 기능 {id="ability-to-not-generate-type-use-and-type-parameter-annotation-targets"}

Kotlin 어노테이션의 Kotlin 타깃 중 `TYPE`이 포함되어 있으면, 해당 어노테이션은 Java 어노테이션 타깃 목록에서 `java.lang.annotation.ElementType.TYPE_USE`로 매핑됩니다. 이는 Kotlin의 `TYPE_PARAMETER` 타깃이 Java의 `java.lang.annotation.ElementType.TYPE_PARAMETER` 타깃으로 매핑되는 것과 같습니다. 이는 API에 이러한 타깃이 없는 API 레벨 26 미만의 Android 클라이언트에서 문제가 됩니다.

Kotlin 1.8.0부터는 새로운 컴파일러 옵션인 `-Xno-new-java-annotation-targets`를 사용하여 `TYPE_USE` 및 `TYPE_PARAMETER` 어노테이션 타깃 생성을 방지할 수 있습니다.

### 최적화를 비활성화하는 새로운 컴파일러 옵션 {id="a-new-compiler-option-for-disabling-optimizations"}

Kotlin 1.8.0에는 더 나은 디버깅 경험을 위해 최적화를 비활성화하는 새로운 `-Xdebug` 컴파일러 옵션이 추가되었습니다.
현재 이 옵션은 코루틴의 "was optimized out" 기능을 비활성화합니다. 향후 더 많은 최적화가 추가되면 이 옵션을 통해 해당 최적화들도 함께 비활성화될 예정입니다.

"was optimized out" 기능은 일시 중단 함수(suspend function)를 사용할 때 변수를 최적화합니다. 그러나 변수가 최적화되면 그 값을 볼 수 없기 때문에 코드를 디버깅하기가 어렵습니다.

> **프로덕션 환경에서는 이 옵션을 절대 사용하지 마세요**: `-Xdebug`를 통해 이 기능을 비활성화하면 [메모리 누수가 발생할 수 있습니다](https://youtrack.jetbrains.com/issue/KT-48678/Coroutine-debugger-disable-was-optimised-out-compiler-feature#focus=Comments-27-6015585.0-0).
>
{style="warning"}

### 구형 백엔드 제거 {id="removal-of-the-old-backend"}

Kotlin 1.5.0에서 IR 기반 백엔드가 [안정화(Stable)](components-stability.md)되었음을 [발표](whatsnew15.md#stable-jvm-ir-backend)했습니다.
이는 Kotlin 1.4.*의 구형 백엔드가 deprecated(지원 중단)되었음을 의미했습니다. Kotlin 1.8.0에서는 이 구형 백엔드가 완전히 제거되었습니다.
이에 따라 컴파일러 옵션 `-Xuse-old-backend` 및 Gradle의 `useOldBackend` 옵션도 제거되었습니다.

### Lombok의 @Builder 어노테이션 지원 {id="support-for-lombok-s-builder-annotation"}

[Kotlin Lombok: Support generated builders (@Builder)](https://youtrack.jetbrains.com/issue/KT-46959) YouTrack 이슈에 대한 커뮤니티의 투표가 매우 많았기에, [@Builder 어노테이션](https://projectlombok.org/features/Builder)을 지원하게 되었습니다.

아직 `@SuperBuilder`나 `@Tolerate` 어노테이션을 지원할 계획은 없지만, [@SuperBuilder](https://youtrack.jetbrains.com/issue/KT-53563/Kotlin-Lombok-Support-SuperBuilder) 및 [@Tolerate](https://youtrack.jetbrains.com/issue/KT-53564/Kotlin-Lombok-Support-Tolerate) 이슈에 충분한 투표가 모이면 다시 검토할 예정입니다.

[Lombok 컴파일러 플러그인 설정 방법 알아보기](lombok.md#gradle).

## Kotlin/Native {id="kotlin-native"}

Kotlin 1.8.0에는 Objective-C 및 Swift 상호 운용성 변경 사항, Xcode 14.1 지원, CocoaPods Gradle 플러그인 개선 사항이 포함되어 있습니다.

* [Xcode 14.1 지원](#support-for-xcode-14-1)
* [Objective-C/Swift 상호 운용성 개선](#improved-objective-c-swift-interoperability)
* [CocoaPods Gradle 플러그인에서 기본적으로 동적 프레임워크 사용](#dynamic-frameworks-by-default-in-the-cocoapods-gradle-plugin)

### Xcode 14.1 지원 {id="support-for-xcode-14-1"}

이제 Kotlin/Native 컴파일러가 안정화된 최신 Xcode 버전인 14.1을 지원합니다. 호환성 개선에는 다음과 같은 변경 사항이 포함됩니다.

* ARM64 플랫폼의 Apple watchOS를 지원하는 watchOS 타깃용 새 `watchosDeviceArm64` 프리셋이 추가되었습니다.
* Kotlin CocoaPods Gradle 플러그인은 이제 기본적으로 Apple 프레임워크에 대한 비트코드(bitcode) 임베딩을 수행하지 않습니다.
* Apple 타깃용 Objective-C 프레임워크의 변경 사항을 반영하도록 플랫폼 라이브러리가 업데이트되었습니다.

### Objective-C/Swift 상호 운용성 개선 {id="improved-objective-c-swift-interoperability"}

Kotlin과 Objective-C 및 Swift의 상호 운용성을 높이기 위해 세 가지 새로운 어노테이션이 추가되었습니다.

* [`@ObjCName`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native/-obj-c-name/)을 사용하면 Kotlin 선언의 이름을 바꾸지 않고도 Swift 또는 Objective-C에서 더 자연스러운(idiomatic) 이름을 지정할 수 있습니다.

  이 어노테이션은 Kotlin 컴파일러에 해당 클래스, 프로퍼티, 파라미터 또는 함수에 대해 커스텀 Objective-C 및 Swift 이름을 사용하도록 지시합니다.

   ```kotlin
   @ObjCName(swiftName = "MySwiftArray")
   class MyKotlinArray {
       @ObjCName("index")
       fun indexOf(@ObjCName("of") element: String): Int = TODO()
   }

   // ObjCName 어노테이션을 사용한 코드
   let array = MySwiftArray()
   let index = array.index(of: "element")
   ```

* [`@HiddenFromObjC`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native/-hidden-from-obj-c/)를 사용하면 Kotlin 선언을 Objective-C로부터 숨길 수 있습니다.

  이 어노테이션은 Kotlin 컴파일러에 함수나 프로퍼티를 Objective-C(결과적으로 Swift)로 내보내지 않도록 지시합니다.
  이를 통해 Kotlin 코드를 Objective-C/Swift에 더욱 친화적으로 만들 수 있습니다.

* [`@ShouldRefineInSwift`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native/-should-refine-in-swift/)는 Kotlin 선언을 Swift로 작성된 래퍼(wrapper)로 대체할 때 유용합니다.

  이 어노테이션은 Kotlin 컴파일러에 생성된 Objective-C API에서 함수 또는 프로퍼티를 `swift_private`으로 표시하도록 지시합니다. 이러한 선언에는 `__` 접두사가 붙어 Swift 코드에서 보이지 않게 됩니다.

  Swift 친화적인 API를 만들기 위해 Swift 코드에서 이러한 선언을 계속 사용할 수는 있지만, Xcode의 자동 완성 등에서는 제안되지 않습니다.

  Swift에서 Objective-C 선언을 정제(refining)하는 방법에 대한 자세한 내용은 [Apple 공식 문서](https://developer.apple.com/documentation/swift/improving-objective-c-api-declarations-for-swift)를 참조하세요.

> 새로운 어노테이션을 사용하려면 [옵트인(opt-in)](opt-in-requirements.md)이 필요합니다.
>
{style="note"}

Kotlin 팀은 이러한 어노테이션을 구현해 주신 [Rick Clephas](https://github.com/rickclephas) 님께 깊은 감사를 드립니다.

### CocoaPods Gradle 플러그인에서 기본적으로 동적 프레임워크 사용 {id="dynamic-frameworks-by-default-in-the-cocoapods-gradle-plugin"}

Kotlin 1.8.0부터 CocoaPods Gradle 플러그인에 의해 등록된 Kotlin 프레임워크는 기본적으로 동적 링크(dynamic link)됩니다.
이전의 정적 구현은 Kotlin Gradle 플러그인의 동작과 일치하지 않았습니다.

```kotlin
kotlin {
    cocoapods {
        framework {
            baseName = "MyFramework"
            isStatic = false // 이제 기본적으로 동적(dynamic)입니다.
        }
    }
}
```

정적 링크 타입을 사용하는 기존 프로젝트가 있고 Kotlin 1.8.0으로 업그레이드하거나(또는 링크 타입을 명시적으로 변경하는 경우), 프로젝트 실행 시 오류가 발생할 수 있습니다. 이를 해결하려면 Xcode 프로젝트를 닫고 Podfile이 있는 디렉터리에서 `pod install`을 실행하세요.

자세한 내용은 [CocoaPods Gradle 플러그인 DSL 레퍼런스](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-dsl-reference.html)를 참조하세요.

## Kotlin Multiplatform: 새로운 Android 소스 세트 레이아웃 {id="kotlin-multiplatform-a-new-android-source-set-layout"}

Kotlin 1.8.0에서는 여러모로 혼란을 주었던 기존의 디렉터리 명명 체계를 대체하는 새로운 Android 소스 세트 레이아웃이 도입되었습니다.

현재 레이아웃에서 생성된 두 개의 `androidTest` 디렉터리 예시를 살펴보겠습니다. 하나는 `KotlinSourceSets`용이고 다른 하나는 `AndroidSourceSets`용입니다.

* 이 둘은 서로 다른 의미를 가집니다. Kotlin의 `androidTest`는 `unitTest` 타입에 속하는 반면, Android의 것은 `integrationTest` 타입에 속합니다.
* 이로 인해 혼란스러운 `SourceDirectories` 레이아웃이 만들어집니다. `src/androidTest/kotlin`에는 `UnitTest`가 있고, `src/androidTest/java`에는 `InstrumentedTest`가 있게 됩니다.
* `KotlinSourceSets`와 `AndroidSourceSets` 모두 Gradle 구성에 유사한 명명 규칙을 사용하므로, Kotlin과 Android 소스 세트 모두에 대해 결과적으로 생성되는 `androidTest` 구성이 `androidTestImplementation`, `androidTestApi`, `androidTestRuntimeOnly`, `androidTestCompileOnly`로 동일해집니다.

이러한 문제 및 기타 기존 문제를 해결하기 위해 새로운 Android 소스 세트 레이아웃을 도입했습니다.
두 레이아웃의 주요 차이점은 다음과 같습니다.

#### KotlinSourceSet 명명 체계 {id="kotlinsourceset-naming-schema"}

| 현재 소스 세트 레이아웃               | 새 소스 세트 레이아웃                |
|----------------------------------------|-------------------------------------|
| `targetName` + `AndroidSourceSet.name` | `targetName` + `AndroidVariantType` |

`{AndroidSourceSet.name}`은 다음과 같이 `{KotlinSourceSet.name}`에 매핑됩니다.

|             | 현재 소스 세트 레이아웃   | 새 소스 세트 레이아웃          |
|-------------|---------------------------|--------------------------------|
| main        | androidMain               | androidMain                    |
| test        | androidTest               | android<b>Unit</b>Test         |
| androidTest | android<b>Android</b>Test | android<b>Instrumented</b>Test |

#### SourceDirectories {id="sourcedirectories"}

| 현재 소스 세트 레이아웃                                 | 새 소스 세트 레이아웃                                                     |
|---------------------------------------------------------|---------------------------------------------------------------------------|
| 레이아웃이 추가적인 `/kotlin` SourceDirectories를 추가함 | `src/{AndroidSourceSet.name}/kotlin`, `src/{KotlinSourceSet.name}/kotlin` |

`{AndroidSourceSet.name}`은 다음과 같이 `{포함된 SourceDirectories}`에 매핑됩니다.

|             | 현재 소스 세트 레이아웃                                    | 새 소스 세트 레이아웃                                                                          |
|-------------|------------------------------------------------------------|------------------------------------------------------------------------------------------------|
| main        | src/androidMain/kotlin, src/main/kotlin, src/main/java     | src/androidMain/kotlin, src/main/kotlin, src/main/java                                         |
| test        | src/androidTest/kotlin, src/test/kotlin, src/test/java     | src/android<b>Unit</b>Test/kotlin, src/test/kotlin, src/test/java                              |
| androidTest | src/android<b>Android</b>Test/kotlin, src/androidTest/java | src/android<b>Instrumented</b>Test/kotlin, src/androidTest/java, <b>src/androidTest/kotlin</b> |

#### AndroidManifest.xml 파일의 위치 {id="the-location-of-the-androidmanifest-xml-file"}

| 현재 소스 세트 레이아웃                                | 새 소스 세트 레이아웃                                 |
|--------------------------------------------------------|-------------------------------------------------------|
| src/{<b>Android</b>SourceSet.name}/AndroidManifest.xml | src/{<b>Kotlin</b>SourceSet.name}/AndroidManifest.xml |

`{AndroidSourceSet.name}`은 다음과 같이 `{AndroidManifest.xml 위치}`에 매핑됩니다.

|       | 현재 소스 세트 레이아웃       | 새 소스 세트 레이아웃                       |
|-------|-------------------------------|---------------------------------------------|
| main  | src/main/AndroidManifest.xml  | src/<b>android</b>Main/AndroidManifest.xml  |
| debug | src/debug/AndroidManifest.xml | src/<b>android</b>Debug/AndroidManifest.xml |

#### Android 테스트와 공통(common) 테스트 간의 관계 {id="the-relation-between-android-and-common-tests"}

새로운 Android 소스 세트 레이아웃은 Android 인스트루멘티드 테스트(새 레이아웃에서는 `androidInstrumentedTest`로 이름 변경됨)와 공통 테스트 간의 관계를 변경합니다.

이전에는 `androidAndroidTest`와 `commonTest` 사이에 기본적으로 `dependsOn` 관계가 있었습니다. 실제로 이는 다음을 의미했습니다.

* `commonTest`의 코드를 `androidAndroidTest`에서 사용할 수 있었습니다.
* `commonTest`의 `expect` 선언에 대응하는 `actual` 구현이 `androidAndroidTest`에 있어야 했습니다.
* `commonTest`에 선언된 테스트가 Android 인스트루멘티드 테스트로도 실행되었습니다.

새로운 Android 소스 세트 레이아웃에서는 `dependsOn` 관계가 기본적으로 추가되지 않습니다. 이전 동작을 원한다면 `build.gradle.kts` 파일에서 이 관계를 직접 선언하세요.

```kotlin
kotlin {
    // ...
    sourceSets {
        val commonTest by getting
        val androidInstrumentedTest by getting {
            dependsOn(commonTest)
        }
    }
}
```

#### Android flavor 지원 {id="support-for-android-flavors"}

이전에는 Kotlin Gradle 플러그인이 `debug` 및 `release` 빌드 타입이나 `demo`, `full`과 같은 커스텀 flavor에 해당하는 Android 소스 세트를 조기에(eagerly) 생성했습니다.
덕분에 `val androidDebug by getting { ... }`과 같은 구문으로 접근할 수 있었습니다.

새로운 Android 소스 세트 레이아웃에서는 이러한 소스 세트가 `afterEvaluate` 단계에서 생성됩니다. 따라서 위와 같은 표현식은 유효하지 않게 되며, `org.gradle.api.UnknownDomainObjectException: KotlinSourceSet with name 'androidDebug' not found`와 같은 오류가 발생합니다.

이를 해결하려면 `build.gradle.kts` 파일에서 새로운 `invokeWhenCreated()` API를 사용하세요.

```kotlin
kotlin {
    // ...
    sourceSets.invokeWhenCreated("androidFreeDebug") {
        // ...
    }
}
```

### 구성 및 설정 {id="configuration-and-setup"}

새 레이아웃은 향후 릴리스에서 기본값이 될 예정입니다. 지금 바로 사용하려면 다음 Gradle 옵션을 활성화하면 됩니다.

```none
kotlin.mpp.androidSourceSetLayoutVersion=2
```

> 새 레이아웃은 Android Gradle 플러그인 7.0 이상이 필요하며, Android Studio 2022.3 이상에서 지원됩니다.
>
{style="note"}

이전의 Android 스타일 디렉터리 사용은 이제 권장되지 않습니다. Kotlin 1.8.0은 지원 중단(deprecation) 주기의 시작을 알리며, 현재 레이아웃에 대해 경고를 표시합니다. 다음 Gradle 프로퍼티를 사용하여 경고를 숨길 수 있습니다.

```none
kotlin.mpp.androidSourceSetLayoutVersion1.nowarn=true
```

## Kotlin/JS {id="kotlin-js"}

Kotlin 1.8.0에서는 JS IR 컴파일러 백엔드가 안정화되었으며 JavaScript 관련 Gradle 빌드 스크립트에 새로운 기능이 추가되었습니다.
* [안정화된 JS IR 컴파일러 백엔드](#stable-js-ir-compiler-backend)
* [yarn.lock 업데이트 알림을 위한 새로운 설정](#new-settings-for-reporting-that-yarn-lock-has-been-updated)
* [Gradle 프로퍼티를 통해 브라우저용 테스트 타깃 추가](#add-test-targets-for-browsers-via-gradle-properties)
* [프로젝트에 CSS 지원을 추가하는 새로운 접근 방식](#new-approach-to-adding-css-support-to-your-project)

### 안정화된 JS IR 컴파일러 백엔드 {id="stable-js-ir-compiler-backend"}

이번 릴리스부터 [Kotlin/JS 중간 표현(IR 기반) 컴파일러](js-ir-compiler.md) 백엔드가 안정화(Stable)되었습니다. 세 가지 백엔드 모두에 대한 인프라를 통일하는 데 다소 시간이 걸렸지만, 이제 모든 백엔드가 Kotlin 코드에 대해 동일한 IR로 작동합니다.

JS IR 컴파일러 백엔드가 안정화됨에 따라 기존 컴파일러 백엔드는 이제 지원 중단(deprecated)되었습니다.

증분 컴파일(Incremental compilation)은 안정화된 JS IR 컴파일러와 함께 기본적으로 활성화됩니다.

아직 구형 컴파일러를 사용하고 있다면 프로젝트를 새 백엔드로 전환하세요.

### yarn.lock 업데이트 알림을 위한 새로운 설정 {id="new-settings-for-reporting-that-yarn-lock-has-been-updated"}

`yarn` 패키지 관리자를 사용하는 경우, `yarn.lock` 파일이 업데이트되었을 때 알림을 받을 수 있는 세 가지 새로운 특수 Gradle 설정이 추가되었습니다. CI 빌드 프로세스 중에 `yarn.lock`이 조용히 변경되었을 때 알림을 받고자 하는 경우 이 설정들을 사용할 수 있습니다.

세 가지 새로운 Gradle 프로퍼티는 다음과 같습니다.

* `YarnLockMismatchReport`: `yarn.lock` 파일의 변경 사항이 보고되는 방식을 지정합니다. 다음 값 중 하나를 사용할 수 있습니다.
    * `FAIL`: 해당 Gradle 작업을 실패 처리합니다. 이것이 기본값입니다.
    * `WARNING`: 변경 사항에 대한 정보를 경고 로그에 기록합니다.
    * `NONE`: 보고를 비활성화합니다.
* `reportNewYarnLock`: 최근 생성된 `yarn.lock` 파일에 대해 명시적으로 보고합니다. 기본적으로 이 옵션은 비활성화되어 있습니다. 처음 시작할 때 새 `yarn.lock` 파일을 생성하는 것이 일반적이기 때문입니다. 이 옵션을 사용하면 파일이 저장소에 커밋되었는지 확인할 수 있습니다.
* `yarnLockAutoReplace`: Gradle 작업이 실행될 때마다 `yarn.lock`을 자동으로 교체합니다.

이러한 옵션을 사용하려면 빌드 스크립트 파일인 `build.gradle.kts`를 다음과 같이 업데이트하세요.

```kotlin
import org.jetbrains.kotlin.gradle.targets.js.yarn.YarnLockMismatchReport
import org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension

rootProject.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin::class.java) {
    rootProject.the<YarnRootExtension>().yarnLockMismatchReport =
        YarnLockMismatchReport.WARNING // NONE | FAIL
    rootProject.the<YarnRootExtension>().reportNewYarnLock = false // true
    rootProject.the<YarnRootExtension>().yarnLockAutoReplace = false // true
}
```

### Gradle 프로퍼티를 통해 브라우저용 테스트 타깃 추가 {id="add-test-targets-for-browsers-via-gradle-properties"}

Kotlin 1.8.0부터는 Gradle 프로퍼티 파일에서 직접 다양한 브라우저용 테스트 타깃을 설정할 수 있습니다. 이렇게 하면 `build.gradle.kts`에 모든 타깃을 작성할 필요가 없으므로 빌드 스크립트 파일의 크기가 줄어듭니다.

이 프로퍼티를 사용하여 모든 모듈에 대한 브라우저 목록을 정의한 다음, 특정 모듈의 빌드 스크립트에서 특정 브라우저를 추가할 수 있습니다.

예를 들어 Gradle 프로퍼티 파일의 다음 줄은 모든 모듈에 대해 Firefox 및 Safari에서 테스트를 실행합니다.

```none
kotlin.js.browser.karma.browsers=firefox,safari
```

해당 프로퍼티에 [사용 가능한 전체 값 목록은 GitHub](https://github.com/JetBrains/kotlin/blob/master/libraries/tools/kotlin-gradle-plugin/src/common/kotlin/org/jetbrains/kotlin/gradle/targets/js/testing/karma/KotlinKarma.kt#L106)에서 확인할 수 있습니다.

Kotlin 팀은 이 기능을 구현해 주신 [Martynas Petuška](https://github.com/mpetuska) 님께 깊은 감사를 드립니다.

### 프로젝트에 CSS 지원을 추가하는 새로운 접근 방식 {id="new-approach-to-adding-css-support-to-your-project"}

이번 릴리스에서는 프로젝트에 CSS 지원을 추가하는 새로운 방식을 제공합니다. 많은 프로젝트에 영향을 미칠 것으로 예상되므로, 아래 설명에 따라 Gradle 빌드 스크립트 파일을 업데이트하는 것을 잊지 마세요.

Kotlin 1.8.0 이전에는 CSS 지원을 추가하기 위해 `cssSupport.enabled` 프로퍼티가 사용되었습니다.

```kotlin
browser {
    commonWebpackConfig {
        cssSupport.enabled = true
    }
}
```

이제는 `cssSupport {}` 블록 내부에서 `enabled.set()` 메서드를 사용해야 합니다.

```kotlin
browser {
    commonWebpackConfig {
        cssSupport {
            enabled.set(true)
        }
    }
}
```

## Gradle {id="gradle"}

Kotlin 1.8.0은 Gradle 버전 7.2 및 7.3을 **완전히** 지원합니다. 최신 Gradle 릴리스까지의 버전도 사용할 수 있지만, 그럴 경우 지원 중단(deprecation) 경고가 발생하거나 일부 새로운 Gradle 기능이 작동하지 않을 수 있음을 유의하세요.

이번 버전에는 많은 변경 사항이 포함되어 있습니다.
* [Kotlin 컴파일러 옵션을 Gradle의 지연 프로퍼티(lazy property)로 노출](#exposing-kotlin-compiler-options-as-gradle-lazy-properties)
* [최소 지원 버전 상향](#bumping-the-minimum-supported-versions)
* [Kotlin 데몬 폴백 전략을 비활성화하는 기능](#ability-to-disable-the-kotlin-daemon-fallback-strategy)
* [전이 종속성에서 최신 kotlin-stdlib 버전 사용](#usage-of-the-latest-kotlin-stdlib-version-in-transitive-dependencies)
* [연관된 Kotlin 및 Java 컴파일 작업의 JVM 타깃 호환성 일치 여부에 대한 필수 검사](#obligatory-check-for-jvm-targets-of-related-kotlin-and-java-compile-tasks)
* [Kotlin Gradle 플러그인의 전이 종속성 해결](#resolution-of-kotlin-gradle-plugins-transitive-dependencies)
* [지원 중단 및 제거 항목](#deprecations-and-removals)

### Kotlin 컴파일러 옵션을 Gradle의 지연 프로퍼티(lazy property)로 노출 {id="exposing-kotlin-compiler-options-as-gradle-lazy-properties"}

사용 가능한 Kotlin 컴파일러 옵션을 [Gradle 지연 프로퍼티(lazy property)](https://docs.gradle.org/current/userguide/lazy_configuration.html)로 노출하고 이를 Kotlin 작업에 더 잘 통합하기 위해 많은 변경 작업을 수행했습니다.

* 컴파일 작업에 새로운 `compilerOptions` 입력이 추가되었습니다. 이는 기존의 `kotlinOptions`와 유사하지만 반환 타입으로 Gradle Properties API의 [`Property`](https://docs.gradle.org/current/javadoc/org/gradle/api/provider/Property.html)를 사용합니다.

  ```kotlin
  tasks.named("compileKotlin", org.jetbrains.kotlin.gradle.tasks.KotlinJvmCompile::class.java) {
      compilerOptions {
          useK2.set(true)
      }
  }
  ```

* Kotlin 도구 작업인 `KotlinJsDce` 및 `KotlinNativeLink`에 기존 `kotlinOptions` 입력과 유사한 새로운 `toolOptions` 입력이 추가되었습니다.
* 새 입력에는 [`@Nested` Gradle 어노테이션](https://docs.gradle.org/current/javadoc/org/gradle/api/tasks/Nested.html)이 적용됩니다. 입력 내부의 모든 프로퍼티에는 [`@Input` 또는 `@Internal`](https://docs.gradle.org/current/userguide/more_about_tasks.html#sec:up_to_date_checks)과 같은 관련 Gradle 어노테이션이 있습니다.
* Kotlin Gradle 플러그인 API 아티팩트에 두 개의 새로운 인터페이스가 추가되었습니다.
    * `org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask`: `compilerOptions` 입력 및 `compileOptions()` 메서드를 가집니다. 모든 Kotlin 컴파일 작업이 이 인터페이스를 구현합니다.
    * `org.jetbrains.kotlin.gradle.tasks.KotlinToolTask`: `toolOptions` 입력 및 `toolOptions()` 메서드를 가집니다. 모든 Kotlin 도구 작업(`KotlinJsDce`, `KotlinNativeLink`, `KotlinNativeLinkArtifactTask`)이 이 인터페이스를 구현합니다.
* 일부 `compilerOptions`는 `String` 타입 대신 새로운 타입을 사용합니다.
    * [`JvmTarget`](https://github.com/JetBrains/kotlin/blob/1.8.0/libraries/tools/kotlin-gradle-compiler-types/src/generated/kotlin/org/jetbrains/kotlin/gradle/dsl/JvmTarget.kt)
    * [`KotlinVersion`](https://github.com/JetBrains/kotlin/blob/1.8.0/libraries/tools/kotlin-gradle-compiler-types/src/generated/kotlin/org/jetbrains/kotlin/gradle/dsl/KotlinVersion.kt) (`apiVersion` 및 `languageVersion` 입력용)
    * [`JsMainFunctionExecutionMode`](https://github.com/JetBrains/kotlin/blob/1.8.0/libraries/tools/kotlin-gradle-compiler-types/src/generated/kotlin/org/jetbrains/kotlin/gradle/dsl/JsMainFunctionExecutionMode.kt)
    * [`JsModuleKind`](https://github.com/JetBrains/kotlin/blob/1.8.0/libraries/tools/kotlin-gradle-compiler-types/src/generated/kotlin/org/jetbrains/kotlin/gradle/dsl/JsModuleKind.kt)
    * [`JsSourceMapEmbedMode`](https://github.com/JetBrains/kotlin/blob/1.8.0/libraries/tools/kotlin-gradle-compiler-types/src/generated/kotlin/org/jetbrains/kotlin/gradle/dsl/JsSourceMapEmbedMode.kt)

  예를 들어 `kotlinOptions.jvmTarget = "11"` 대신 `compilerOptions.jvmTarget.set(JvmTarget.JVM_11)`을 사용할 수 있습니다.

  `kotlinOptions` 타입은 변경되지 않았으며, 내부적으로 `compilerOptions` 타입으로 변환됩니다.
* Kotlin Gradle 플러그인 API는 이전 릴리스와 바이너리 호환성을 유지합니다. 그러나 `kotlin-gradle-plugin` 아티팩트에는 일부 소스 및 ABI를 깨뜨리는 변경 사항이 있습니다. 이러한 변경 사항의 대부분은 일부 내부 타입에 제네릭 파라미터가 추가된 것과 관련이 있습니다. 중요한 변경 사항 중 하나는 `KotlinNativeLink` 작업이 더 이상 `AbstractKotlinNativeCompile` 작업을 상속하지 않는다는 점입니다.
* `KotlinJsCompilerOptions.outputFile` 및 관련 `KotlinJsOptions.outputFile` 옵션이 지원 중단되었습니다. 대신 `Kotlin2JsCompile.outputFileProperty` 작업 입력을 사용하세요.

> Kotlin Gradle 플러그인은 여전히 Android 확장 프로그램에 `KotlinJvmOptions` DSL을 추가합니다.
>
> ```kotlin
> android { 
>     kotlinOptions {
>         jvmTarget = "11"
>     }
> }
> ```
>
> 이는 `compilerOptions` DSL이 모듈 수준에 추가될 때, [이 이슈](https://youtrack.jetbrains.com/issue/KT-15370/Gradle-DSL-add-module-level-kotlin-options)의 범위 내에서 변경될 예정입니다.
>
{style="note"}

#### 제한 사항 {id="limitations"}

> `kotlinOptions` 작업 입력 및 `kotlinOptions{...}` 작업 DSL은 유지 관리 모드에 있으며 향후 릴리스에서 지원 중단될 예정입니다. 개선 사항은 `compilerOptions` 및 `toolOptions`에만 적용됩니다.
>
{style="warning"}

`kotlinOptions`에서 setter나 getter를 호출하면 `compilerOptions`의 관련 프로퍼티로 위임됩니다.
이로 인해 다음과 같은 제한 사항이 발생합니다.
* `compilerOptions`와 `kotlinOptions`는 작업 실행 단계에서 변경할 수 없습니다(아래 단락의 예외 참조).
* `freeCompilerArgs`는 불변(immutable) `List<String>`을 반환하므로, 예를 들어 `kotlinOptions.freeCompilerArgs.remove("something")`은 실패합니다.

`kotlin-dsl` 및 [Jetpack Compose](https://developer.android.com/jetpack/compose)가 활성화된 Android Gradle 플러그인(AGP)을 비롯한 여러 플러그인이 작업 실행 단계에서 `freeCompilerArgs` 속성을 수정하려고 시도합니다. Kotlin 1.8.0에서는 이를 위한 임시 해결책을 추가했습니다. 이 해결책을 통해 모든 빌드 스크립트나 플러그인이 실행 단계에서 `kotlinOptions.freeCompilerArgs`를 수정할 수 있지만 빌드 로그에 경고가 발생합니다. 이 경고를 비활성화하려면 새 Gradle 프로퍼티인 `kotlin.options.suppressFreeCompilerArgsModificationWarning=true`를 사용하세요. Gradle은 [`kotlin-dsl` 플러그인](https://github.com/gradle/gradle/issues/22091) 및 [Jetpack Compose가 활성화된 AGP](https://issuetracker.google.com/u/1/issues/247544167)에 대한 수정 사항을 추가할 예정입니다.

### 최소 지원 버전 상향 {id="bumping-the-minimum-supported-versions"}

Kotlin 1.8.0부터 지원되는 최소 Gradle 버전은 6.8.3이며, 지원되는 최소 Android Gradle 플러그인 버전은 4.1.3입니다.

사용 가능한 Gradle 버전과 [Kotlin Gradle 플러그인의 호환성은 문서에서 확인](gradle-configure-project.md#apply-the-plugin)할 수 있습니다.

### Kotlin 데몬 폴백 전략을 비활성화하는 기능 {id="ability-to-disable-the-kotlin-daemon-fallback-strategy"}

새로운 Gradle 프로퍼티 `kotlin.daemon.useFallbackStrategy`가 추가되었으며, 기본값은 `true`입니다. 값이 `false`이면 데몬 시작 또는 통신에 문제가 발생할 때 빌드가 실패합니다. Kotlin 컴파일 작업에도 새로운 `useDaemonFallbackStrategy` 프로퍼티가 있으며, 둘 다 사용할 경우 Gradle 프로퍼티보다 우선 적용됩니다. 컴파일을 실행하기에 메모리가 부족한 경우 로그에서 관련 메시지를 확인할 수 있습니다.

Kotlin 컴파일러의 폴백 전략은 데몬이 어떻게든 실패할 경우 Kotlin 데몬 외부에서 컴파일을 실행하는 것입니다. Gradle 데몬이 켜져 있으면 컴파일러는 "In process" 전략을 사용합니다. Gradle 데몬이 꺼져 있으면 컴파일러는 "Out of process" 전략을 사용합니다. 자세한 내용은 [컴파일러 실행 전략](compiler-execution-strategy.md)을 참조하세요.
다른 전략으로 조용히 폴백되면 많은 시스템 리소스를 소모하거나 비결정적인(non-deterministic) 빌드를 초래할 수 있으니 주의하세요. 자세한 내용은 이 [YouTrack 이슈](https://youtrack.jetbrains.com/issue/KT-48843/Add-ability-to-disable-Kotlin-daemon-fallback-strategy)를 참조하세요.

### 전이 종속성에서 최신 kotlin-stdlib 버전 사용 {id="usage-of-the-latest-kotlin-stdlib-version-in-transitive-dependencies"}

종속성에 Kotlin 버전 1.8.0 이상을 명시적으로 작성하는 경우(예: `implementation("org.jetbrains.kotlin:kotlin-stdlib:1.8.0")`), Kotlin Gradle 플러그인은 전이 종속성인 `kotlin-stdlib-jdk7` 및 `kotlin-stdlib-jdk8`에도 해당 Kotlin 버전을 사용합니다. 이는 서로 다른 stdlib 버전으로 인한 클래스 중복을 방지하기 위함입니다([`kotlin-stdlib-jdk7` 및 `kotlin-stdlib-jdk8`의 `kotlin-stdlib` 통합](#updated-jvm-compilation-target)에 대해 자세히 알아보기).
`kotlin.stdlib.jdk.variants.version.alignment` Gradle 프로퍼티를 사용하여 이 동작을 비활성화할 수 있습니다.

```none
kotlin.stdlib.jdk.variants.version.alignment=false
```

버전 정렬과 관련된 문제가 발생하는 경우, 빌드 스크립트에서 `kotlin-bom`에 대한 플랫폼 종속성을 선언하여 Kotlin [BOM](https://docs.gradle.org/current/userguide/platforms.html#sub:bom_import)을 통해 모든 버전을 정렬하세요.

```kotlin
implementation(platform("org.jetbrains.kotlin:kotlin-bom:1.8.0"))
```

기타 사례와 제안된 해결책은 [문서](gradle-configure-project.md#other-ways-to-align-versions)에서 확인하세요.

### 연관된 Kotlin 및 Java 컴파일 작업의 JVM 타깃 호환성 일치 여부에 대한 필수 검사 {id="obligatory-check-for-jvm-targets-of-related-kotlin-and-java-compile-tasks"}

> 소스 파일이 Kotlin으로만 작성되어 있고 Java를 사용하지 않는 경우에도 이 섹션의 내용이 JVM 프로젝트에 적용됩니다.
>
{style="note"}

[이번 릴리스부터](https://youtrack.jetbrains.com/issue/KT-54993/Raise-kotlin.jvm.target.validation.mode-check-default-level-to-error-when-build-is-running-on-Gradle-8) Gradle 8.0 이상(아직 릴리스되지 않은 Gradle 버전) 프로젝트의 경우 [`kotlin.jvm.target.validation.mode` 프로퍼티](gradle-configure-project.md#check-for-jvm-target-compatibility-of-related-compile-tasks)의 기본값이 `error`로 변경되며, JVM 타깃이 호환되지 않으면 플러그인이 빌드를 실패 처리합니다.

기본값을 `warning`에서 `error`로 변경한 것은 Gradle 8.0으로의 원활한 마이그레이션을 위한 준비 단계입니다. **이 프로퍼티를 `error`로 설정**하고 [툴체인을 구성](gradle-configure-project.md#gradle-java-toolchains-support)하거나 JVM 버전을 수동으로 일치시킬 것을 권장합니다.

[타깃 호환성을 확인하지 않을 경우 발생할 수 있는 문제](gradle-configure-project.md#what-can-go-wrong-if-targets-are-incompatible)에 대해 자세히 알아보세요.

### Kotlin Gradle 플러그인의 전이 종속성 해결 {id="resolution-of-kotlin-gradle-plugins-transitive-dependencies"}

Kotlin 1.7.0에서는 [Gradle 플러그인 변형 지원](whatsnew17.md#support-for-gradle-plugin-variants)을 도입했습니다.
이러한 플러그인 변형으로 인해 빌드 클래스패스에 특정 종속성(일반적으로 `kotlin-gradle-plugin-api`)의 서로 다른 버전에 종속된 다양한 버전의 [Kotlin Gradle 플러그인](https://plugins.gradle.org/u/kotlin)이 포함될 수 있습니다. 이는 종속성 해결 문제로 이어질 수 있으므로, `kotlin-dsl` 플러그인을 예로 들어 다음과 같은 해결책을 제안합니다.

Gradle 7.6의 `kotlin-dsl` 플러그인은 `org.jetbrains.kotlin.plugin.sam.with.receiver:1.7.10` 플러그인에 종속되며, 이 플러그인은 `kotlin-gradle-plugin-api:1.7.10`에 종속됩니다. `org.jetbrains.kotlin.gradle.jvm:1.8.0` 플러그인을 추가하는 경우, 버전 간(`1.8.0` 및 `1.7.10`)의 불일치와 변형 속성의 [`org.gradle.plugin.api-version`](https://docs.gradle.org/current/javadoc/org/gradle/api/attributes/plugin/GradlePluginApiVersion.html) 값 때문에 이 `kotlin-gradle-plugin-api:1.7.10` 전이 종속성으로 인해 종속성 해결 오류가 발생할 수 있습니다. 임시 해결책으로 이 [제약 조건(constraint)](https://docs.gradle.org/current/userguide/dependency_constraints.html#sec:adding-constraints-transitive-deps)을 추가하여 버전을 정렬하세요. 이 해결책은 현재 계획 중인 [Kotlin Gradle 플러그인 라이브러리 정렬 플랫폼](https://youtrack.jetbrains.com/issue/KT-54691/Kotlin-Gradle-Plugin-libraries-alignment-platform)이 구현될 때까지 필요할 수 있습니다.

```kotlin
dependencies {
    constraints {
        implementation("org.jetbrains.kotlin:kotlin-sam-with-receiver:1.8.0")
    }
}
```

이 제약 조건은 전이 종속성에 대해 빌드 클래스패스에서 `org.jetbrains.kotlin:kotlin-sam-with-receiver:1.8.0` 버전이 사용되도록 강제합니다. 유사한 [사례에 대한 자세한 내용은 Gradle 이슈 트래커](https://github.com/gradle/gradle/issues/22510#issuecomment-1292259298)에서 확인하세요.

### 지원 중단 및 제거 항목 {id="deprecations-and-removals"}

Kotlin 1.8.0에서는 다음 프로퍼티 및 메서드에 대한 지원 중단 주기가 계속 진행됩니다.

* [Kotlin 1.7.0 릴리스 노트](whatsnew17.md#changes-in-compile-tasks)에서 `KotlinCompile` 작업에 향후 릴리스에서 제거될 deprecated된 Kotlin 프로퍼티 `classpath`가 여전히 포함되어 있다고 안내한 바 있습니다. 이제 `KotlinCompile` 작업의 `classpath` 프로퍼티에 대한 지원 중단 수준이 `error`로 변경되었습니다. 모든 컴파일 작업은 컴파일에 필요한 라이브러리 목록으로 `libraries` 입력을 사용합니다.
* Gradle Workers API를 통해 [kapt](kapt.md)를 실행할 수 있도록 지원하던 `kapt.use.worker.api` 프로퍼티를 제거했습니다. 기본적으로 [kapt는 Kotlin 1.3.70부터 Gradle workers를 사용](kapt.md#run-kapt-tasks-in-parallel)해 왔으며, 이 방식을 유지하는 것을 권장합니다.
* Kotlin 1.7.0에서는 [`kotlin.compiler.execution.strategy` 프로퍼티의 지원 중단 주기 시작을 발표](whatsnew17.md#deprecation-of-the-kotlin-compiler-execution-strategy-system-property)했습니다. 이번 릴리스에서는 이 프로퍼티가 제거되었습니다. 다른 방법으로 [Kotlin 컴파일러 실행 전략을 정의하는 방법](compiler-execution-strategy.md)을 알아보세요.

## 표준 라이브러리 {id="standard-library"}

Kotlin 1.8.0의 변경 사항:
* [JVM 컴파일 타깃 업데이트](#updated-jvm-compilation-target)
* 여러 함수의 안정화 – [Java와 Kotlin 간의 TimeUnit 변환](#timeunit-conversion-between-java-and-kotlin), [`cbrt()`](#cbrt), [Java `Optionals` 확장 함수](#java-optionals-extension-functions)
* [비교 및 뺄셈이 가능한 `TimeMark`의 프리뷰 제공](#comparable-and-subtractable-timemarks)
* [`java.nio.file.path`용 실험적 확장 함수 포함](#recursive-copying-or-deletion-of-directories)
* [kotlin-reflect 성능 향상](#improved-kotlin-reflect-performance)

### JVM 컴파일 타깃 업데이트 {id="updated-jvm-compilation-target"}

Kotlin 1.8.0에서는 표준 라이브러리(`kotlin-stdlib`, `kotlin-reflect`, `kotlin-script-*`)가 JVM 타깃 1.8로 컴파일됩니다. 이전에는 표준 라이브러리가 JVM 타깃 1.6으로 컴파일되었습니다.

Kotlin 1.8.0은 더 이상 JVM 타깃 1.6과 1.7을 지원하지 않습니다. 이에 따라 해당 아티팩트의 내용이 `kotlin-stdlib`에 병합되었으므로 빌드 스크립트에서 `kotlin-stdlib-jdk7`과 `kotlin-stdlib-jdk8`을 별도로 선언할 필요가 없습니다.

> 빌드 스크립트에서 `kotlin-stdlib-jdk7` 및 `kotlin-stdlib-jdk8`을 종속성으로 명시적으로 선언한 경우 `kotlin-stdlib`로 대체해야 합니다.
>
{style="note"}

서로 다른 버전의 stdlib 아티팩트를 혼용하면 클래스가 중복되거나 누락될 수 있으니 주의하세요. 이를 방지하기 위해 Kotlin Gradle 플러그인을 사용하여 [stdlib 버전을 정렬](#usage-of-the-latest-kotlin-stdlib-version-in-transitive-dependencies)할 수 있습니다.

### cbrt() {id="cbrt"}

`double` 또는 `float`의 실수 세제곱근(cube root)을 계산할 수 있는 `cbrt()` 함수가 이제 안정화(Stable)되었습니다.

```kotlin
import kotlin.math.*

fun main() {
    val num = 27
    val negNum = -num

    println("The cube root of ${num.toDouble()} is: " +
            cbrt(num.toDouble()))
    println("The cube root of ${negNum.toDouble()} is: " +
            cbrt(negNum.toDouble()))
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.8"}

### Java와 Kotlin 간의 TimeUnit 변환 {id="timeunit-conversion-between-java-and-kotlin"}

`kotlin.time`의 `toTimeUnit()` 및 `toDurationUnit()` 함수가 이제 안정화(Stable)되었습니다. Kotlin 1.6.0에서 실험적(Experimental)으로 도입된 이 함수들은 Kotlin과 Java 간의 상호 운용성을 향상시킵니다. 이제 Java의 `java.util.concurrent.TimeUnit`과 Kotlin의 `kotlin.time.DurationUnit` 간에 쉽게 변환할 수 있습니다. 이 함수들은 JVM에서만 지원됩니다.

```kotlin
import kotlin.time.*

// Java에서 사용하기 위한 코드
fun wait(timeout: Long, unit: TimeUnit) {
    val duration: Duration = timeout.toDuration(unit.toDurationUnit())
    ...
}
```

### 비교 및 뺄셈이 가능한 TimeMark {id="comparable-and-subtractable-timemarks"}

> `TimeMark`의 새로운 기능은 [실험적(Experimental)](components-stability.md#stability-levels-explained)이며, 이를 사용하려면 `@OptIn(ExperimentalTime::class)` 또는 `@ExperimentalTime`을 사용하여 옵트인해야 합니다.
>
{style="warning"}

Kotlin 1.8.0 이전에는 여러 `TimeMark`와 **현재(now)** 사이의 시간 차이를 계산하려면 한 번에 하나의 `TimeMark`에 대해서만 `elapsedNow()`를 호출할 수 있었습니다. 두 번의 `elapsedNow()` 함수 호출이 정확히 같은 시간에 실행될 수 없었기 때문에 결과를 비교하기가 어려웠습니다.

이를 해결하기 위해 Kotlin 1.8.0에서는 동일한 시간 소스(time source)에서 생성된 `TimeMark`들을 서로 빼고 비교할 수 있습니다. 이제 **현재**를 나타내는 새 `TimeMark` 인스턴스를 생성하고 여기에서 다른 `TimeMark`를 뺄 수 있습니다. 이렇게 하면 계산을 통해 얻은 결과가 상호 간에 상대적임이 보장됩니다.

```kotlin
import kotlin.time.*
fun main() {
//sampleStart
    val timeSource = TimeSource.Monotonic
    val mark1 = timeSource.markNow()
    Thread.sleep(500) // 0.5초 대기
    val mark2 = timeSource.markNow()

    // 1.8.0 이전
    repeat(4) { n ->
        val elapsed1 = mark1.elapsedNow()
        val elapsed2 = mark2.elapsedNow()

        // elapsed1과 elapsed2 사이의 차이는 두 elapsedNow() 호출 사이에 
        // 경과한 시간에 따라 달라질 수 있음
        println("Measurement 1.${n + 1}: elapsed1=$elapsed1, " +
                "elapsed2=$elapsed2, diff=${elapsed1 - elapsed2}")
    }
    println()

    // 1.8.0부터
    repeat(4) { n ->
        val mark3 = timeSource.markNow()
        val elapsed1 = mark3 - mark1
        val elapsed2 = mark3 - mark2

        // 이제 경과 시간은 고정된 값인 mark3를 기준으로 계산됨
        println("Measurement 2.${n + 1}: elapsed1=$elapsed1, " +
                "elapsed2=$elapsed2, diff=${elapsed1 - elapsed2}")
    }
    // 시간 마크(time mark)끼리 서로 비교하는 것도 가능
    // mark2가 mark1보다 나중에 캡처되었으므로 이는 true임
    println(mark2 > mark1)
//sampleEnd
}

```
{kotlin-runnable="true" kotlin-min-compiler-version="1.8"}

이 새로운 기능은 서로 다른 프레임을 나타내는 여러 `TimeMark` 간의 차이를 계산하거나 비교해야 하는 애니메이션 계산에 특히 유용합니다.

### 디렉터리의 재귀적 복사 또는 삭제 {id="recursive-copying-or-deletion-of-directories"}

> `java.nio.file.path`를 위한 이러한 새 함수들은 [실험적(Experimental)](components-stability.md#stability-levels-explained)입니다.
> 이를 사용하려면 `@OptIn(kotlin.io.path.ExperimentalPathApi::class)` 또는 `@kotlin.io.path.ExperimentalPathApi`로 옵트인해야 합니다.
> 또는 컴파일러 옵션 `-opt-in=kotlin.io.path.ExperimentalPathApi`를 사용할 수도 있습니다.
>
{style="warning"}

`java.nio.file.Path`에 대해 다음 작업을 재귀적으로 수행할 수 있는 두 개의 새로운 확장 함수 `copyToRecursively()` 및 `deleteRecursively()`가 도입되었습니다.

* 디렉터리와 그 하위 내용을 다른 대상으로 재귀적으로 복사.
* 디렉터리와 그 하위 내용을 재귀적으로 삭제.

이 함수들은 백업 프로세스의 일부로 매우 유용하게 사용될 수 있습니다.

#### 오류 처리 {id="error-handling"}

`copyToRecursively()`를 사용할 때 `onError` 람다 함수를 오버로딩하여 복사 중 예외가 발생할 경우 수행할 작업을 정의할 수 있습니다.

```kotlin
sourceRoot.copyToRecursively(destinationRoot, followLinks = false,
    onError = { source, target, exception ->
        logger.logError(exception, "Failed to copy $source to $target")
        OnErrorResult.TERMINATE
    })
```
{validate="false"}

`deleteRecursively()`를 사용할 때 파일이나 폴더를 삭제하는 동안 예외가 발생하면 해당 파일이나 폴더는 건너뜁니다. 삭제가 완료되면 `deleteRecursively()`는 발생한 모든 예외를 억제된 예외(suppressed exceptions)로 포함하는 `IOException`을 발생시킵니다.

#### 파일 덮어쓰기 {id="file-overwrite"}

`copyToRecursively()` 실행 중 대상 디렉터리에 파일이 이미 존재하는 것을 발견하면 예외가 발생합니다.
파일을 덮어쓰려면 `overwrite`를 인수로 받는 오버로드를 사용하고 이를 `true`로 설정하세요.

```kotlin
fun setUpEnvironment(projectDirectory: Path, fixtureName: String) {
    fixturesRoot.resolve(COMMON_FIXTURE_NAME)
        .copyToRecursively(projectDirectory, followLinks = false)
    fixturesRoot.resolve(fixtureName)
        .copyToRecursively(projectDirectory, followLinks = false,
            overwrite = true) // 공통 fixture 패치
}
```
{validate="false"}

#### 커스텀 복사 동작 {id="custom-copying-action"}

복사를 위한 고유한 커스텀 로직을 정의하려면 `copyAction`을 추가 인수로 받는 오버로드를 사용하세요.
`copyAction`을 사용하면 원하는 동작이 포함된 람다 함수를 제공할 수 있습니다.

```kotlin
sourceRoot.copyToRecursively(destinationRoot, followLinks = false) { source, target ->
    if (source.name.startsWith(".")) {
        CopyActionResult.SKIP_SUBTREE
    } else {
        source.copyToIgnoringExistingDirectory(target, followLinks = false)
        CopyActionResult.CONTINUE
    }
}
```
{validate="false"}

이러한 확장 함수에 대한 자세한 내용은 [API 레퍼런스](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.io.path/java.nio.file.-path/copy-to-recursively.html)를 참조하세요.

### Java Optionals 확장 함수 {id="java-optionals-extension-functions"}

[Kotlin 1.7.0](whatsnew17.md#new-experimental-extension-functions-for-java-optionals)에서 도입되었던 확장 함수들이 이제 안정화(Stable)되었습니다. 이 함수들은 Java의 Optional 클래스 작업을 단순화합니다. JVM에서 `Optional` 객체의 값을 꺼내거나(unwrap) 변환하는 데 사용할 수 있으며, Java API 작업을 더욱 간결하게 만들어 줍니다. 자세한 내용은 [Kotlin 1.7.0의 새로운 기능](whatsnew17.md#new-experimental-extension-functions-for-java-optionals)을 참조하세요.

### kotlin-reflect 성능 향상 {id="improved-kotlin-reflect-performance"}

`kotlin-reflect`가 이제 JVM 타깃 1.8로 컴파일된다는 점을 활용하여 내부 캐시 메커니즘을 Java의 `ClassValue`로 마이그레이션했습니다. 이전에는 `KClass`만 캐시했지만, 이제는 `KType` 및 `KDeclarationContainer`도 캐시합니다. 이러한 변경을 통해 `typeOf()`를 호출할 때 성능이 크게 향상되었습니다.

## 문서 업데이트 {id="documentation-updates"}

Kotlin 문서에 주목할 만한 변경 사항이 있었습니다.

### 개편 및 신규 페이지 {id="revamped-and-new-pages"}

* [Gradle 개요](gradle.md) – Gradle 빌드 시스템을 사용하여 Kotlin 프로젝트를 구성하고 빌드하는 방법, 사용 가능한 컴파일러 옵션, Kotlin Gradle 플러그인의 컴파일 및 캐시에 대해 알아봅니다.
* [Java와 Kotlin의 Null 가능성](java-to-kotlin-nullability-guide.md) – null이 될 수 있는 변수를 처리하는 Java와 Kotlin의 접근 방식 차이점을 살펴봅니다.
* [Lincheck 가이드](lincheck-guide.md) – JVM에서 동시성 알고리즘을 테스트하기 위해 Lincheck 프레임워크를 설정하고 사용하는 방법을 알아봅니다.

### 신규 및 업데이트된 튜토리얼 {id="new-and-updated-tutorials"}

* [Gradle 및 Kotlin/JVM 시작하기](get-started-with-jvm-gradle-project.md) – IntelliJ IDEA 및 Gradle을 사용하여 콘솔 애플리케이션을 만듭니다.
* [Ktor 및 SQLDelight를 사용한 멀티플랫폼 앱 만들기](https://kotlinlang.org/docs/multiplatform/multiplatform-ktor-sqldelight.html) – Kotlin Multiplatform Mobile을 사용하여 iOS 및 Android용 모바일 애플리케이션을 만듭니다.
* [Kotlin Multiplatform 시작하기](https://kotlinlang.org/docs/multiplatform/multiplatform-create-first-app.html) – Kotlin을 사용한 크로스 플랫폼 모바일 개발에 대해 알아보고 Android와 iOS 모두에서 작동하는 앱을 만듭니다.

## Kotlin 1.8.0 설치 {id="install-kotlin-1-8-0"}

[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 2021.3, 2022.1 및 2022.2에서는 Kotlin 플러그인을 버전 1.8.0으로 업데이트하도록 자동으로 제안합니다. IntelliJ IDEA 2022.3의 경우 향후 마이너 업데이트에 Kotlin 플러그인 1.8.0 버전이 번들로 제공될 예정입니다.

> IntelliJ IDEA 2022.3에서 기존 프로젝트를 Kotlin 1.8.0으로 마이그레이션하려면 Kotlin 버전을 `1.8.0`으로 변경하고 Gradle 또는 Maven 프로젝트를 다시 임포트하세요.
>
{style="note"}

Android Studio Electric Eel (221) 및 Flamingo (222)의 경우, Kotlin 플러그인 1.8.0 버전이 향후 Android Studio 업데이트와 함께 제공될 예정입니다. 새로운 커맨드 라인 컴파일러는 [GitHub 릴리스 페이지](https://github.com/JetBrains/kotlin/releases/tag/v1.8.0)에서 다운로드할 수 있습니다.

## Kotlin 1.8.0 호환성 가이드 {id="compatibility-guide-for-kotlin-1-8-0"}

Kotlin 1.8.0은 기능 릴리스(feature release)이므로 이전 버전의 언어로 작성된 코드와 호환되지 않는 변경 사항이 포함될 수 있습니다. 이러한 변경 사항의 자세한 목록은 [Kotlin 1.8.0 호환성 가이드](compatibility-guide-18.md)에서 확인하세요.