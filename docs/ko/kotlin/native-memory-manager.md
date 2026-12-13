[//]: # (title: Kotlin/Native 메모리 관리)

Kotlin/Native는 JVM, Go 및 기타 주요 기술과 유사한 최신 메모리 관리자를 사용하며, 다음과 같은 특징을 포함합니다:

* 객체는 공유 힙(shared heap)에 저장되며 모든 스레드에서 접근할 수 있습니다.
* 지역 변수 및 전역 변수와 같은 "루트(root)"에서 도달할 수 없는 객체를 수집하기 위해 주기적으로 추적 가비지 컬렉션(tracing garbage collection)을 수행합니다.

## 가비지 컬렉터 {id="garbage-collector"}

Kotlin/Native의 가비지 컬렉터(GC) 알고리즘은 지속적으로 발전하고 있습니다. 현재는 힙을 세대(generation)별로 나누지 않는 CMS(Concurrent Mark and Sweep) 컬렉터로 동작합니다.

GC는 별도의 스레드에서 실행되며 메모리 압박 휴리스틱(heuristics) 또는 타이머에 의해 시작됩니다. 또는 [수동으로 호출](#enable-garbage-collection-manually)할 수도 있습니다.

GC는 애플리케이션 스레드, GC 스레드 및 선택적 마커(marker) 스레드를 포함하여 여러 스레드에서 마크(mark) 큐를 병렬로 처리합니다. 애플리케이션 스레드와 최소 하나 이상의 GC 스레드가 마킹 과정에 참여합니다. 기본적으로 마킹 단계는 애플리케이션 스레드와 동시에(concurrently) 실행되므로 GC 일시 중단 시간(pause time)을 줄여줍니다. GC 성능은 [GC 로그](#monitor-gc-performance)를 통해 모니터링할 수 있습니다.

> `kotlin.native.binary.gcMarkSingleThreaded=true` 컴파일러 옵션을 사용하면 마크 단계의 병렬화를 비활성화할 수 있습니다.
> 그러나 대용량 힙에서는 가비지 컬렉터의 일시 중단 시간이 늘어날 수 있습니다.
>
{style="tip"}

마킹 단계가 완료되면 GC는 약한 참조(weak reference)를 처리하고 마킹되지 않은 객체를 가리키는 참조를 null로 설정합니다. 기본적으로 약한 참조는 동시(concurrent) 처리되어 GC 일시 중단 시간을 줄입니다.

CMS에 문제가 발생하면 PMCS(Parallel Mark Concurrent Sweep) 설정으로 다시 전환할 수 있습니다. 전환하려면 `gradle.properties` 파일에 다음 [바이너리 옵션](native-binary-options.md)을 설정하세요:

```none
kotlin.native.binary.gc=pmcs
```

### 수동으로 가비지 컬렉션 실행 {id="enable-garbage-collection-manually"}

가비지 컬렉터를 강제로 시작하려면 `kotlin.native.internal.GC.collect()`를 호출하세요. 이 메서드는 새로운 컬렉션을 트리거하고 완료될 때까지 대기합니다.

### GC 성능 모니터링 {id="monitor-gc-performance"}

GC 성능을 모니터링하려면 로그를 확인하고 문제를 진단할 수 있습니다. 로깅을 활성화하려면 Gradle 빌드 스크립트에 다음 컴파일러 옵션을 설정하세요:

```none
-Xruntime-logs=gc=info
```

현재 로그는 `stderr`로만 출력됩니다.

Apple 플랫폼에서는 Xcode Instruments 툴킷을 활용하여 iOS 앱 성능을 디버깅할 수 있습니다. 가비지 컬렉터는 Instruments에서 사용할 수 있는 signpost로 일시 중단을 보고합니다. Signpost를 사용하면 앱 내에서 커스텀 로깅이 가능하므로 GC 일시 중단이 애플리케이션 프리징(freeze)과 일치하는지 확인할 수 있습니다.

앱에서 GC 관련 일시 중단을 추적하려면 다음 단계를 따르세요:

1. 해당 기능을 활성화하려면 `gradle.properties` 파일에 다음 컴파일러 옵션을 설정합니다:
  
   ```none
   kotlin.native.binary.enableSafepointSignposts=true
   ```

2. Xcode를 열고 **Product** | **Profile**로 이동하거나 <shortcut>Cmd + I</shortcut>를 누릅니다. 그러면 앱이 컴파일되고 Instruments가 실행됩니다.
3. 템플릿 선택 창에서 **os_signpost**를 선택합니다.
4. **subsystem**에 `org.kotlinlang.native.runtime`, **category**에 `safepoint`를 지정하여 구성합니다.
5. 빨간색 녹화 버튼을 클릭하여 앱을 실행하고 signpost 이벤트 기록을 시작합니다:

   ![signpost로 GC 일시 중단 추적](native-gc-signposts.png){width=700}

   여기서 가장 아래쪽 그래프의 각 파란색 블롭(blob)은 개별 signpost 이벤트, 즉 GC 일시 중단을 나타냅니다.

### 가비지 컬렉션 비활성화 {id="disable-garbage-collection"}

GC를 활성화 상태로 유지하는 것을 권장합니다. 그러나 테스트 목적이거나 문제가 발생하여 단시간만 실행되는 프로그램의 경우와 같이 특정 상황에서는 GC를 비활성화할 수 있습니다. 비활성화하려면 `gradle.properties` 파일에 다음 바이너리 옵션을 설정하세요:

```none
kotlin.native.binary.gc=noop
```

> 이 옵션을 활성화하면 GC가 Kotlin 객체를 수집하지 않으므로 프로그램이 실행되는 동안 메모리 사용량이 계속 증가합니다. 시스템 메모리가 고갈되지 않도록 주의하세요.
>
{style="warning"}

## 메모리 소비 {id="memory-consumption"}

Kotlin/Native는 자체 [메모리 할당자(memory allocator)](https://github.com/JetBrains/kotlin/blob/master/kotlin-native/runtime/src/alloc/custom/README.md)를 사용합니다. 시스템 메모리를 페이지로 나누어 연속적인 순서로 독립적인 스윕(sweep)을 수행할 수 있도록 합니다. 각 할당은 페이지 내의 메모리 블록이 되며, 페이지는 블록 크기를 추적합니다. 다양한 페이지 타입이 여러 할당 크기에 맞게 최적화되어 있습니다. 메모리 블록의 연속적인 배치는 할당된 모든 블록에 대한 효율적인 순회를 보장합니다.

스레드가 메모리를 할당할 때 할당 크기에 따라 적합한 페이지를 검색합니다. 스레드는 다양한 크기 범주에 맞는 페이지 세트를 유지합니다. 일반적으로 지정된 크기의 현재 페이지에서 할당을 수용할 수 있습니다. 그렇지 않은 경우 스레드는 공유 할당 공간에서 다른 페이지를 요청합니다. 이 페이지는 이미 사용 가능하거나, 스윕이 필요하거나, 새로 생성해야 할 수 있습니다.

Kotlin/Native 메모리 할당자에는 급격한 메모리 할당 증가에 대한 보호 기능이 포함되어 있습니다. 뮤테이터(mutator)가 많은 양의 가비지를 빠르게 할당하기 시작하여 GC 스레드가 이를 따라가지 못해 메모리 사용량이 끝없이 증가하는 상황을 방지합니다. 이 경우 GC는 해당 반복(iteration)이 완료될 때까지 stop-the-world 단계를 강제로 실행합니다.

직접 메모리 소비를 모니터링하고, 메모리 누수를 확인하며, 메모리 소비를 조정할 수 있습니다.

### 메모리 소비 모니터링 {id="monitor-memory-consumption"}

메모리 문제를 디버깅하기 위해 메모리 관리자 메트릭을 확인할 수 있습니다. 또한 Apple 플랫폼에서는 Kotlin의 메모리 소비를 추적할 수 있습니다.

#### 메모리 누수 확인 {id="check-for-memory-leaks"}

메모리 관리자 메트릭에 접근하려면 `kotlin.native.internal.GC.lastGCInfo()`를 호출하세요. 이 메서드는 가비지 컬렉터의 마지막 실행에 대한 통계를 반환합니다. 이 통계는 다음에 유용합니다:

* 전역 변수 사용 시 메모리 누수 디버깅
* 테스트 실행 시 누수 확인

```kotlin
import kotlin.native.internal.*
import kotlin.test.*

class Resource

val global = mutableListOf<Resource>()

@OptIn(ExperimentalStdlibApi::class)
fun getUsage(): Long {
    GC.collect()
    return GC.lastGCInfo!!.memoryUsageAfter["heap"]!!.totalObjectsSizeBytes
}

fun run() {
    global.add(Resource())
    // 다음 줄을 제거하면 테스트가 실패합니다
    global.clear()
}

@Test
fun test() {
    val before = getUsage()
    // 모든 임시 객체가 정리되었는지 확인하기 위해 별도의 함수를 사용합니다
    run()
    val after = getUsage()
    assertEquals(before, after)
}
```

#### Apple 플랫폼에서 메모리 소비 추적 {id="track-memory-consumption-on-apple-platforms"}

Apple 플랫폼에서 메모리 문제를 디버깅할 때 Kotlin 코드가 예약한 메모리 양을 확인할 수 있습니다. Kotlin의 점유율은 식별자로 태그가 지정되며 Xcode Instruments의 VM Tracker와 같은 도구를 통해 추적할 수 있습니다.

이 기능은 다음 조건이 _모두_ 충족되는 경우 기본 Kotlin/Native 메모리 할당자에서만 사용할 수 있습니다:

* **태깅 활성화**. 메모리에 유효한 식별자가 태그되어야 합니다. Apple은 240에서 255 사이의 숫자를 권장하며, 기본값은 246입니다.

  `kotlin.native.binary.mmapTag=0` Gradle 프로퍼티를 설정하면 태깅이 비활성화됩니다.

* **mmap을 통한 할당**. 할당자가 파일을 메모리에 매핑하기 위해 `mmap` 시스템 호출을 사용해야 합니다.

  `kotlin.native.binary.disableMmap=true` Gradle 프로퍼티를 설정하면 기본 할당자가 `mmap` 대신 `malloc`을 사용합니다.

* **페이징 활성화**. 할당의 페이징(버퍼링)이 활성화되어 있어야 합니다.

  [`kotlin.native.binary.pagedAllocator=false`](#disable-allocator-paging) Gradle 프로퍼티를 설정하면 대신 객체 단위로 메모리가 예약됩니다.

### 메모리 소비 조정 {id="adjust-memory-consumption"}

예상치 못하게 메모리 소비가 높게 나타나는 경우 다음 해결 방법을 시도해 보세요:

#### Kotlin 업데이트 {id="update-kotlin"}

Kotlin을 최신 버전으로 업데이트하세요. 메모리 관리자는 지속적으로 개선되고 있으므로 간단한 컴파일러 업데이트만으로도 메모리 소비가 개선될 수 있습니다.

#### 할당자 페이징 비활성화 {id="disable-allocator-paging"}
<primary-label ref="experimental-opt-in"/>

할당 페이징(버퍼링)을 비활성화하여 메모리 할당자가 객체 단위로 메모리를 예약하도록 할 수 있습니다. 경우에 따라 엄격한 메모리 제한을 충족하거나 애플리케이션 시작 시 메모리 소비를 줄이는 데 도움이 될 수 있습니다.

설정하려면 `gradle.properties` 파일에 다음 옵션을 추가하세요:

```none
kotlin.native.binary.pagedAllocator=false
```

> 할당자 페이징이 비활성화되면 [Apple 플랫폼에서 메모리 소비 추적](#track-memory-consumption-on-apple-platforms)을 사용할 수 없습니다.
> 
{style="note"}

#### Latin-1 문자열 지원 활성화 {id="enable-support-for-latin-1-strings"}
<primary-label ref="experimental-opt-in"/>

기본적으로 Kotlin의 문자열은 각 문자가 2바이트로 표현되는 UTF-16 인코딩을 사용하여 저장됩니다. 경우에 따라 소스 코드에 비해 바이너리에서 문자열이 두 배 많은 공간을 차지하고 데이터를 읽을 때 두 배 많은 메모리를 차지할 수 있습니다.

애플리케이션의 바이너리 크기를 줄이고 메모리 소비를 조정하기 위해 Latin-1 인코딩 문자열에 대한 지원을 활성화할 수 있습니다. [Latin-1 (ISO 8859-1)](https://en.wikipedia.org/wiki/ISO/IEC_8859-1) 인코딩은 처음 256개의 유니코드 문자를 단 1바이트로 표현합니다.

활성화하려면 `gradle.properties` 파일에 다음 옵션을 설정하세요:

```none
kotlin.native.binary.latin1Strings=true
```

Latin-1 지원을 사용하면 모든 문자가 해당 범위 내에 있는 한 문자열이 Latin-1 인코딩으로 저장됩니다. 그렇지 않으면 기본 UTF-16 인코딩이 사용됩니다.

> 이 기능은 실험적(Experimental)이므로 cinterop 확장 함수인 [`String.pin`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/pin.html), [`String.usePinned`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/use-pinned.html), [`String.refTo`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/ref-to.html)의 효율성이 떨어집니다. 이러한 함수를 호출할 때마다 UTF-16으로의 자동 문자열 변환이 트리거될 수 있습니다.
> 
{style="note"}

이러한 옵션으로도 문제가 해결되지 않으면 [YouTrack](https://kotl.in/issue)에 이슈를 생성해 주세요.

## 백그라운드에서의 단위 테스트 {id="unit-tests-in-the-background"}

단위 테스트에서는 메인 스레드 큐를 처리하는 주체가 없으므로 모킹(mock)되지 않은 이상 `Dispatchers.Main`을 사용하지 마세요. 모킹은 `kotlinx-coroutines-test`의 `Dispatchers.setMain`을 호출하여 수행할 수 있습니다.

`kotlinx.coroutines`에 의존하지 않거나 어떤 이유로 `Dispatchers.setMain`이 동작하지 않는 경우, 테스트 론처 구현을 위해 다음 임시 해결 방법(workaround)을 시도해 보세요:

```kotlin
package testlauncher

import platform.CoreFoundation.*
import kotlin.native.concurrent.*
import kotlin.native.internal.test.*
import kotlin.system.*

@OptIn(ObsoleteWorkersApi::class)
fun mainBackground(args: Array<String>): Unit = withWorker("main-background") {
    executeAfter(0L) {
        @OptIn(kotlin.experimental.ExperimentalNativeApi::class)
        val result = testLauncherEntryPoint(args)
        exitProcess(result)
    }
    CFRunLoopRun()
    error("CFRunLoopRun should never return")
}
```
{initial-collapse-state="collapsed" collapsible="true"}

그런 다음 `-e testlauncher.mainBackground` 컴파일러 옵션을 사용하여 테스트 바이너리를 컴파일하세요.

## 다음 단계 {id="what-s-next"}

* [레거시 메모리 관리자에서 마이그레이션](native-migration-guide.md)
* [Swift/Objective-C ARC 연동 세부 사항 확인](native-arc-integration.md)