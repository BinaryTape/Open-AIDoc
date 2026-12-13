[//]: # (title: npm 의존성 사용)

Kotlin/JS 프로젝트에서는 모든 의존성을 Gradle 플러그인을 통해 관리할 수 있습니다. 여기에는 `kotlinx.coroutines`, `kotlinx.serialization` 또는 `ktor-client`와 같은 Kotlin 멀티플랫폼 라이브러리가 포함됩니다.

[npm](https://www.npmjs.com/)의 JavaScript 패키지에 의존하도록 설정하기 위해, Gradle DSL은 npm에서 가져오려는 패키지를 지정할 수 있는 `npm()` 함수를 제공합니다. [`is-sorted`](https://www.npmjs.com/package/is-sorted)라는 npm 패키지를 가져오는 예시를 살펴보겠습니다.

Gradle 빌드 파일에서 해당 소스 세트의 `dependencies {}` 블록에 npm 의존성을 선언합니다:

<tabs group="npm-dsl">
<tab title="Kotlin 2.5.0 이상" group-key="new-dsl">

```kotlin
kotlin {
    sourceSets {
        jsMain.dependencies {
            // ...
            npm("is-sorted", "^1.0.5")
        }
    }
}
```

새로운 DSL은 Kotlin 2.5.0부터 사용할 수 있습니다. 자세한 내용은 [npm 의존성](js-project-setup.md#npm-dependencies)을 참고하세요.

</tab>
<tab title="Kotlin 2.4.21 이하" group-key="old-npm">

```kotlin
kotlin {
    sourceSets {
        jsMain {
            dependencies {
                // ...
                implementation(npm("is-sorted", "^1.0.5"))
            }
        }
    }
}
```

</tab>
</tabs>

JavaScript 모듈은 일반적으로 동적 타입인 반면 Kotlin은 정적 타입 언어이므로, 일종의 어댑터를 제공해야 합니다. Kotlin에서는 이러한 어댑터를 _외부 선언(external declarations)_이라고 부릅니다. 단 하나의 함수만 제공하는 `is-sorted` 패키지의 경우, 이 선언은 매우 간단하게 작성할 수 있습니다. 소스 폴더 안에 `is-sorted.kt`라는 새 파일을 생성하고 다음 내용을 작성합니다:

```kotlin
@JsModule("is-sorted")
@JsNonModule
external fun <T> sorted(a: Array<T>): Boolean
```

CommonJS를 타깃으로 사용하는 경우, `@JsModule` 및 `@JsNonModule` 애너테이션을 그에 맞게 조정해야 합니다.

이제 이 JavaScript 함수를 일반적인 Kotlin 함수처럼 사용할 수 있습니다. 매개변수와 반환 타입을 단순히 `dynamic`으로 정의하는 대신 헤더 파일에 타입 정보를 제공했으므로, 컴파일러 지원과 타입 검사도 제대로 활용할 수 있습니다.

```kotlin
console.log("Hello, Kotlin/JS!")
console.log(sorted(arrayOf(1,2,3)))
console.log(sorted(arrayOf(3,1,2)))
```

브라우저 또는 Node.js에서 이 세 줄을 실행하면, `sorted` 호출이 `is-sorted` 패키지에서 내보낸 함수에 올바르게 매핑되었음을 보여주는 결과가 출력됩니다:

```kotlin
Hello, Kotlin/JS!
true
false
```

JavaScript 생태계에는 패키지에서 함수를 노출하는 여러 방법(예: 명명된 내보내기(named export) 또는 기본 내보내기(default export))이 있으므로, 다른 npm 패키지의 경우 외부 선언 구조를 약간 다르게 작성해야 할 수도 있습니다.

선언 작성 방법에 대해 자세히 알아보려면 [Kotlin에서 JavaScript 호출하기](js-interop.md)를 참고하세요.