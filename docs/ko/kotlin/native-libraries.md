[//]: # (title: Kotlin/Native 라이브러리)

## 라이브러리 컴파일 {id="library-compilation"}

프로젝트의 빌드 파일이나 Kotlin/Native 컴파일러를 사용하여 라이브러리용 `*.klib` 아티팩트를 생성할 수 있습니다.

### Gradle 빌드 파일 사용 {id="using-gradle-build-file"}

Gradle 빌드 파일에 [Kotlin/Native 타깃](native-target-support.md)을 지정하여 `*.klib` 라이브러리 아티팩트를 컴파일할 수 있습니다.

1. `build.gradle(.kts)` 파일에 하나 이상의 Kotlin/Native 타깃을 선언합니다. 예를 들면 다음과 같습니다.

   ```kotlin
   // build.gradle.kts
   plugins {
       kotlin("multiplatform") version "%kotlinVersion%"
   }
 
   kotlin {
       macosArm64()    // macOS 환경
       // linuxArm64() // Linux 환경
       // mingwX64()   // Windows 환경
   }
   ```

2. `<target>Klib` 작업을 실행합니다. 예를 들면 다음과 같습니다.

   ```bash
   ./gradlew macosArm64Klib
   ```

Gradle은 해당 타깃의 소스 파일을 자동으로 컴파일하고 프로젝트의 `build/libs` 디렉터리에 `.klib` 아티팩트를 생성합니다.

### Kotlin/Native 컴파일러 사용 {id="using-kotlin-native-compiler"}

Kotlin/Native 컴파일러로 라이브러리를 생성하려면 다음 단계를 따릅니다.

1. [Kotlin/Native 컴파일러를 다운로드하고 설치합니다.](native-get-started.md#download-and-install-the-compiler)
2. Kotlin/Native 소스 파일을 라이브러리로 컴파일하려면 `-produce library` 또는 `-p library` 옵션을 사용합니다.

   ```bash
   kotlinc-native foo.kt -p library -o bar
   ```

   이 명령은 `foo.kt` 파일의 내용을 `bar`라는 이름의 라이브러리로 컴파일하여 `bar.klib` 아티팩트를 생성합니다.

3. 다른 파일을 라이브러리에 링크하려면 `-library <name>` 또는 `-l <name>` 옵션을 사용합니다. 예를 들면 다음과 같습니다.

   ```bash
   kotlinc-native qux.kt -l bar
   ```
   
   이 명령은 `qux.kt` 소스 파일의 내용과 `bar.klib` 라이브러리를 컴파일하여 최종 실행 바이너리인 `program.kexe`를 생성합니다.

## klib 유틸리티 {id="klib-utility"}

**klib** 라이브러리 관리 유틸리티를 사용하면 다음 구문으로 라이브러리를 검사할 수 있습니다.

```bash
klib <command> <library path> [<option>]
```

현재 사용할 수 있는 명령은 다음과 같습니다.

| 명령 | 설명 |
|-------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `info` | 라이브러리에 대한 일반 정보입니다. |
| `dump-abi` | 라이브러리의 ABI 스냅샷을 덤프합니다. 스냅샷의 각 줄은 하나의 선언에 해당합니다. 어떤 선언에 ABI 비호환 변경이 발생하면 스냅샷의 해당 줄에서 이를 확인할 수 있습니다. |
| `dump-ir` | 라이브러리 선언의 중간 표현(IR, Intermediate Representation)을 출력으로 덤프합니다. 디버깅 용도로만 사용하세요. |
| `dump-ir-signatures` | 라이브러리의 모든 비공개(non-private) 선언 및 이 라이브러리가 사용하는 모든 비공개 선언의 IR 시그니처를 (두 개의 개별 목록으로) 덤프합니다. 이 명령은 순수하게 IR 데이터에만 의존합니다. |
| `dump-ir-inlinable-functions` | 라이브러리에 포함된 인라인 가능 함수의 IR을 출력으로 덤프합니다. 디버깅 용도로만 사용하세요. |
| `dump-metadata` | 모든 라이브러리 선언의 메타데이터를 출력으로 덤프합니다. 디버깅 용도로만 사용하세요. |
| `dump-metadata-signatures` | 라이브러리 메타데이터를 기반으로 모든 비공개 라이브러리 선언의 IR 시그니처를 덤프합니다. 대부분의 경우 IR을 기반으로 시그니처를 렌더링하는 `dump-ir-signatures` 명령의 출력과 동일합니다. 그러나 컴파일 중에 IR 변환 컴파일러 플러그인(예: Compose)을 사용하는 경우 패치된 선언의 시그니처가 다를 수 있습니다. |

위의 모든 덤프 명령은 시그니처를 덤프할 때 렌더링할 IR 시그니처 버전을 klib 유틸리티에 지정하는 `-signature-version {N}` 인수를 추가로 받을 수 있습니다. 지정하지 않으면 라이브러리가 지원하는 최신 버전이 사용됩니다. 예를 들면 다음과 같습니다.

```bash
klib dump-metadata-signatures mylib.klib -signature-version 1
```

또한, `dump-metadata` 명령은 출력에 포함된 모든 선언의 IR 시그니처를 출력하도록 klib 유틸리티에 지시하는 `-print-signatures {true|false}` 인수를 받을 수 있습니다.

## 라이브러리 생성 및 사용 {id="creating-and-using-a-library"}

1. 소스 코드를 `kotlinizer.kt`에 작성하여 라이브러리를 만듭니다.

   ```kotlin
   package kotlinizer

   val String.kotlinized
       get() = "Kotlin $this"
   ```

2. 라이브러리를 `.klib`로 컴파일합니다.

   ```bash
   kotlinc-native kotlinizer.kt -p library -o kotlinizer
   ```

3. 현재 디렉터리에 라이브러리가 생성되었는지 확인합니다.

   ```bash
   ls kotlinizer.klib
   ```

4. 라이브러리에 대한 일반 정보를 확인합니다.

   ```bash
   klib info kotlinizer.klib
   ```

5. `use.kt` 파일에 간단한 프로그램을 작성합니다.

   ```kotlin
   import kotlinizer.*

   fun main(args: Array<String>) {
       println("Hello, ${"world".kotlinized}!")
   }
   ```

6. `use.kt` 소스 파일을 라이브러리에 링크하여 프로그램을 컴파일합니다.

   ```bash
   kotlinc-native use.kt -l kotlinizer -o kohello
   ```

7. 프로그램을 실행합니다.

   ```bash
   ./kohello.kexe
   ```

출력 결과로 `Hello, Kotlin world!`가 표시되어야 합니다.

## 라이브러리 탐색 순서 {id="library-search-sequence"}

> 라이브러리 탐색 메커니즘은 곧 변경될 예정입니다. 이 섹션의 업데이트를 확인하시고 지원 중단된(deprecated) 옵션에 의존하지 마세요.
> 
{style="note"}

`-library foo` 옵션이 주어지면 컴파일러는 다음 순서로 `foo` 라이브러리를 탐색합니다.

1. 현재 컴파일 디렉터리 또는 절대 경로.
2. 기본 저장소에 설치된 라이브러리.

   > 기본 저장소는 `~/.konan`입니다. `konan.data.dir` Gradle 프로퍼티를 설정하여 변경할 수 있습니다.
   > 
   > 또는 `cinterop` 및 `konanc` 도구를 사용할 때 `-Xkonan-data-dir` 컴파일러 옵션을 사용하여 디렉터리의 사용자 지정 경로를 구성할 수도 있습니다.
   > 
   {style="note"}

3. `$installation/klib` 디렉터리에 설치된 라이브러리.

## 라이브러리 형식 {id="library-format"}

Kotlin/Native 라이브러리는 사전 정의된 디렉터리 구조를 포함하는 zip 파일로, 레이아웃은 다음과 같습니다.

`foo.klib`의 압축을 `foo/`로 풀면 다음과 같이 구성됩니다.

```text
- foo/
  - $component_name/
    - ir/
      - 직렬화된 Kotlin IR.
    - targets/
      - $platform/
        - kotlin/
          - LLVM 비트코드로 컴파일된 Kotlin.
        - native/
          - 추가 네이티브 객체의 비트코드 파일.
      - $another_platform/
        - 플랫폼별 kotlin 및 native 쌍이 여러 개 있을 수 있습니다.
    - linkdata/
      - 직렬화된 링크 메타데이터를 포함하는 ProtoBuf 파일 세트.
    - resources/
      - 이미지 등의 일반 리소스. (아직 사용되지 않음).
    - manifest - 라이브러리를 설명하는 Java 프로퍼티 형식의 파일.
```

Kotlin/Native 컴파일러 설치 경로의 `klib/common/stdlib` 디렉터리에서 예제 레이아웃을 확인할 수 있습니다.

## klib에서 상대 경로 사용 {id="using-relative-paths-in-klibs"}

소스 파일의 직렬화된 IR 표현은 `klib` 라이브러리의 [일부](#library-format)입니다. 올바른 디버그 정보를 생성하기 위해 파일 경로가 여기에 포함됩니다. 기본적으로 저장되는 경로는 절대 경로입니다.

`-Xklib-relative-path-base` 컴파일러 옵션을 사용하면 형식을 변경하여 아티팩트에 상대 경로만 사용할 수 있습니다. 이를 적용하려면 소스 파일의 기본 경로(base path)를 하나 이상 인수로 전달합니다.

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask
// ...

tasks.named<KotlinCompilationTask<*>>("compileKotlin").configure {
    // $base는 소스 파일의 기본 경로입니다
    compilerOptions.freeCompilerArgs.add("-Xklib-relative-path-base=$base")
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
import org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask
// ...

tasks.named('compileKotlin', KotlinCompilationTask) {
    compilerOptions {
        // $base는 소스 파일의 기본 경로입니다
        freeCompilerArgs.add("-Xklib-relative-path-base=$base")
    }
}
``` 

</tab>
</tabs>

## 다음 단계 {id="what-s-next"}

[cinterop 도구를 사용하여 `*.klib` 아티팩트를 생성하는 방법 알아보기](native-definition-file.md)