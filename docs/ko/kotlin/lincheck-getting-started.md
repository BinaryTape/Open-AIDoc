[//]: # (title: Lincheck 시작하기)
[//]: # (description: 이 빠른 시작 가이드에서는 Lincheck 설정, 첫 번째 Lincheck 테스트 작성 및)
[//]: # (테스트 보고서 해석 방법을 안내합니다.)

이 빠른 시작 가이드에서는 Lincheck 설정, 첫 번째 Lincheck 테스트 작성 및 테스트 보고서 해석 방법을 안내합니다.

다음 내용을 학습하게 됩니다:
* 새 IntelliJ IDEA 프로젝트를 생성하고 Lincheck을 설치합니다.
* 첫 번째 동시성 테스트를 작성하고 Lincheck으로 실행합니다.
* 동시성 자료구조를 생성하고 두 가지 테스트 전략을 사용하여 Lincheck으로 테스트합니다.

## 프로젝트 생성 {id="create-a-project"}

IntelliJ IDEA에서 기존 Kotlin 프로젝트를 열거나 [새 프로젝트를 생성](https://kotlinlang.org/docs/jvm-get-started.html)합니다.

## 의존성 추가 {id="add-dependencies"}

프로젝트에서 Lincheck을 사용하려면 빌드 구성에 해당 의존성을 추가합니다:

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
// build.gradle.kts
repositories {
    mavenCentral()
}

dependencies {
    testImplementation("org.jetbrains.lincheck:lincheck:%lincheckVersion%")
    testImplementation(kotlin("test"))
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
// build.gradle
repositories {
    mavenCentral()
}

dependencies {
    testImplementation "org.jetbrains.lincheck:lincheck:%lincheckVersion%"
    testImplementation "org.jetbrains.kotlin:kotlin-test"
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<!-- pom.xml -->
<project>
    <dependencies>
         <dependency>
             <groupId>org.jetbrains.lincheck</groupId>
             <artifactId>lincheck</artifactId>
             <version>%lincheckVersion%</version>
             <scope>test</scope>
         </dependency>
         <dependency>
             <groupId>org.jetbrains.kotlin</groupId>
             <artifactId>kotlin-test</artifactId>
             <scope>test</scope>
         </dependency>
    </dependencies>
    ...
</project>
```

</tab>
</tabs>

## 첫 번째 테스트 작성하기 {id="write-your-first-test"}

기본적인 동시성 테스트의 경우, 각 스레드에서 어떤 작업을 실행해야 하는지와 예상되는 단언문(assertion)을 설명하는 테스트 함수를 생성합니다. Lincheck은 [모델 체킹(model checking)](lincheck-testing-strategies.md#model-checking)을 사용하여 프로그램의 가능한 스레드 인터리빙(thread interleaving)을 탐색하고 올바르지 않은 동작이 발생할 경우 오류 보고서를 제공합니다.

1. `src/test` 디렉터리에 `CounterTest.kt` 파일을 생성합니다.
2. `org.jetbrains.lincheck`, `kotlinx.concurrent`, `kotlin.test` 라이브러리를 임포트합니다:

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterTest.kt" include-lines="3-5" }

3. 변수를 생성하고 해당 변수를 조작하는 두 개의 스레드를 생성하는 테스트를 작성합니다:

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterTest.kt" include-symbol="CounterTest" }

4. 테스트를 실행합니다. Lincheck은 잘못된 동작을 유발한 스레드 인터리빙이 포함된 보고서를 생성합니다:

    > 오류 추적을 시각화하려면 [Lincheck 플러그인](https://plugins.jetbrains.com/plugin/24171-lincheck)을
    > 설치하세요.
    > 
    {style="note"}
   
    ```text
    | ------------------------------------------------------------------------------- |
    |                   Main Thread                   |   Thread 1    |   Thread 2    |
    | ------------------------------------------------------------------------------- |
    | thread(block = Lambda#2): Thread#1              |               |               |
    | thread(block = Lambda#3): Thread#2              |               |               |
    | switch (reason: waiting for Thread 1 to finish) |               |               |
    |                                                 |               | run()         |
    |                                                 |               |   counter ➜ 0 |
    |                                                 |               |   switch      |
    |                                                 | run()         |               |
    |                                                 |   counter ➜ 0 |               |
    |                                                 |   counter = 1 |               |
    |                                                 |               |   counter = 1 |
    | Thread#1.join()                                 |               |               |
    | Thread#2.join()                                 |               |               |
    | counter.element ➜ 1                             |               |               |
    | assertEquals(2, 1): threw AssertionFailedError  |               |               |
    | ------------------------------------------------------------------------------- |
    ```

    Lincheck은 `inc()` 작업 중 하나가 `counter` 값을 덮어쓰는 스레드 인터리빙을 발견했습니다.
    <deflist collapsible="true">
        <def title="단계별 보고서 설명" default-state="collapsed">
        <list type="decimal">
            <li> Thread 2에서 JVM이 초기 <code>counter</code> 값을 읽습니다.</li>
            <li> 실행 흐름이 Thread 2에서 Thread 1로 전환됩니다.</li>
            <li> Thread 1에서 JVM이 카운터를 증가시킵니다. 변수에서 값을 읽고, 값을 증가시킨 후, 다시 변수에 값을 쓰는 <code>inc()</code> 작업의 모든 단계가 중단 없이 수행됩니다.</li>
            <li> 실행 흐름이 다시 Thread 2로 전환됩니다.</li>
            <li> Thread 2에서 JVM이 1단계에서 가져온 값을 증가시키고 그 결과를 <code>counter</code> 변수에 씁니다.</li>
            </list>
            </def>
    </deflist>

## 자료구조에 대한 테스트 작성하기 {id="write-a-test-for-a-data-structure"}

기본적인 동시성 테스트 외에도 Lincheck은 동시성 자료구조를 테스트하기 위한 [선언적 접근 방식](lincheck-how-to-test-data-structures.md)을 지원합니다.

Lincheck에서 자료구조를 테스트하려면 자료구조의 동시성 메서드와 테스트 함수만 선언하면 됩니다. Lincheck은 무작위 동시성 시나리오를 생성하여 실행하고 오류 보고서를 제공합니다.

이 섹션에서는 간단한 카운터를 테스트합니다:

1. `src/test` 디렉터리에 `CounterStructureTest.kt` 파일을 생성합니다.
2. `lincheck.datastructures` 및 `kotlin.test` 라이브러리를 임포트합니다:

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterStructureTest.kt" include-lines="3,5-6" }

3. `Counter` 구조를 생성합니다:

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="Counter" }
   
4. `CounterStructureTest` 클래스를 생성합니다. 구조의 초기 상태를 설정하고 구조의 동시성 작업을 `@Operation` 어노테이션으로 지정합니다:

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterStructureTest.kt" include-lines="15-22,37" }

5. `CounterStructureTest` 클래스에서 `Lincheck.runConcurrentTest()`를 호출하는 테스트 함수를 선언합니다.

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="CounterStructureTest.test" }

6. 테스트를 실행합니다. Lincheck이 비정상적인 동작을 감지하면 버그를 유발한 동시성 시나리오를 보고합니다.

    ```text
    | ------------------- |
    | Thread 1 | Thread 2 |
    | ------------------- |
    | inc(): 1 | inc(): 1 |
    | ------------------- |
    ```

## 다음 단계 {id="what-s-next"}

Lincheck에서 [동시성 자료구조를 테스트하기 위한 선언적 접근 방식](lincheck-how-to-test-data-structures.md)에 대해 알아보세요.