[//]: # (title: Kotlin 커맨드 라인 컴파일러)

모든 Kotlin 릴리스에는 독립 실행형(standalone) 버전의 컴파일러가 함께 제공됩니다. 최신 버전을 수동으로 다운로드하거나 패키지 매니저를 통해 설치할 수 있습니다.

> 커맨드 라인 컴파일러를 설치하는 것이 Kotlin을 사용하기 위한 필수 단계는 아닙니다.
> 일반적인 방식은 [IntelliJ IDEA](https://www.jetbrains.com/idea/)나 [Android Studio](https://developer.android.com/studio)와 같이 공식적으로 Kotlin을 지원하는 IDE 또는 코드 에디터를 사용하여 Kotlin 애플리케이션을 작성하는 것입니다.
> 이러한 도구들은 별도의 설정 없이도 완전한 Kotlin 지원을 즉시 제공합니다.
> 
> [IDE에서 Kotlin 시작하기](getting-started.md)를 확인해 보세요.
> 
{style="note"}

## 컴파일러 설치 {id="install-the-compiler"}

### 수동 설치 {id="manual-install"}

Kotlin 컴파일러를 수동으로 설치하려면 다음 단계를 따르세요.

1. [GitHub Releases](%kotlinLatestUrl%)에서 최신 버전(`kotlin-compiler-%kotlinVersion%.zip`)을 다운로드합니다.
2. 독립 실행형 컴파일러의 압축을 특정 디렉터리에 풀고, 선택적으로 `kotlinc/bin` 디렉터리를 시스템 경로(PATH)에 추가합니다.
`bin` 디렉터리에는 Windows, macOS 및 Linux에서 Kotlin을 컴파일하고 실행하는 데 필요한 스크립트가 포함되어 있습니다.

> Windows에서 Kotlin 커맨드 라인 컴파일러를 사용하려는 경우 수동으로 설치하는 것을 권장합니다.
> 
{style="note"}

### SDKMAN! {id="sdkman"}

macOS, Linux, Cygwin, FreeBSD, Solaris와 같은 UNIX 기반 시스템에서 Kotlin을 더 쉽게 설치할 수 있는 방법은 [SDKMAN!](https://sdkman.io)을 사용하는 것입니다. Bash 및 ZSH 셸에서도 작동합니다. [SDKMAN! 설치 방법 알아보기](https://sdkman.io/install).

SDKMAN!을 통해 Kotlin 컴파일러를 설치하려면 터미널에서 다음 명령을 실행하세요.

```bash
sdk install kotlin
```

### Homebrew {id="homebrew"}

macOS에서는 [Homebrew](https://brew.sh/)를 통해 컴파일러를 설치할 수도 있습니다.

```bash
brew update
brew install kotlin
```

### Snap 패키지 {id="snap-package"}

Ubuntu 16.04 이상에서 [Snap](https://snapcraft.io/)을 사용하는 경우 커맨드 라인에서 컴파일러를 설치할 수 있습니다.

```bash
sudo snap install --classic kotlin
```

## 애플리케이션 생성 및 실행 {id="create-and-run-an-application"}

1. Kotlin으로 `"Hello, World!"`를 출력하는 간단한 콘솔 JVM 애플리케이션을 만듭니다.
   코드 에디터에서 다음 코드가 포함된 `hello.kt`라는 새 파일을 생성합니다.

   ```kotlin
   fun main() {
       println("Hello, World!")
   }
   ```

2. Kotlin 컴파일러를 사용하여 애플리케이션을 컴파일합니다.

   ```bash
   kotlinc hello.kt -include-runtime -d hello.jar
   ```

   * `-d` 옵션은 생성된 클래스 파일의 출력 경로를 지정하며, 디렉터리 또는 **.jar** 파일일 수 있습니다.
   * `-include-runtime` 옵션은 Kotlin 런타임 라이브러리를 포함시켜 결과 **.jar** 파일을 자체적으로 실행 가능한 상태로 만듭니다.

   사용 가능한 모든 옵션을 확인하려면 다음을 실행하세요.

   ```bash
   kotlinc -help
   ```

3. 애플리케이션을 실행합니다.

   ```bash
   java -jar hello.jar
   ```

> Kotlin/Native 애플리케이션을 컴파일하려면 [Kotlin/Native 컴파일러](native-get-started.md#using-the-command-line-compiler)를 사용하세요.
> 
{style="note"}

## 라이브러리 컴파일 {id="compile-a-library"}

다른 Kotlin 애플리케이션에서 사용할 라이브러리를 개발하는 경우, Kotlin 런타임을 포함하지 않고 **.jar** 파일을 빌드할 수 있습니다.

```bash
kotlinc hello.kt -d hello.jar
```

이 방식으로 컴파일된 바이너리는 Kotlin 런타임에 의존하므로, 컴파일된 라이브러리가 사용될 때마다 클래스패스(classpath)에 Kotlin 런타임이 존재하는지 확인해야 합니다.

또한 `kotlinr` 스크립트를 사용하여 Kotlin 컴파일러가 생성한 바이너리를 실행할 수도 있습니다.

```bash
kotlinr -classpath hello.jar HelloKt
```

`HelloKt`는 `hello.kt` 파일에 대해 Kotlin 컴파일러가 생성하는 메인 클래스 이름입니다.

> Kotlin/Native 라이브러리를 컴파일하려면 [Kotlin/Native 컴파일러](native-libraries.md#using-kotlin-native-compiler)를 사용하세요.
>
{style="note"}

## 스크립트 실행 {id="run-scripts"}

Kotlin을 스크립팅 언어로 사용할 수 있습니다.
Kotlin 스크립트는 최상위 수준(top-level)의 실행 가능한 코드가 포함된 Kotlin 소스 파일(`.kts`)입니다.

```kotlin
import java.io.File

// 전달된 경로를 가져오거나("-d some/path"), 현재 경로를 사용합니다.
val path = if (args.contains("-d")) args[1 + args.indexOf("-d")]
           else "."

val folders = File(path).listFiles { file -> file.isDirectory() }
folders?.forEach { folder -> println(folder) }
```

스크립트를 실행하려면 컴파일러에 `-script` 옵션과 해당 스크립트 파일을 전달합니다.

```bash
kotlinc -script list_folders.kts -- -d <path_to_folder_to_inspect>
```

Kotlin은 외부 프로퍼티 추가, 정적 또는 동적 종속성 제공 등 스크립트 커스터마이징을 위한 실험적 지원을 제공합니다.
커스터마이징은 적절한 지원 코드가 포함된 애너테이션이 적용된 Kotlin 클래스인 이른바 _스크립트 정의(script definitions)_에 의해 정의됩니다.
스크립트 파일 확장자는 적절한 정의를 선택하는 데 사용됩니다.
[Kotlin 맞춤형 스크립팅](custom-script-deps-tutorial.md)에 대해 자세히 알아보세요.

올바르게 준비된 스크립트 정의는 컴파일 클래스패스에 적절한 jar 파일이 포함되어 있을 때 자동으로 감지되고 적용됩니다. 또는 컴파일러에 `-script-templates` 옵션을 전달하여 정의를 수동으로 지정할 수도 있습니다.

```bash
kotlinc -script-templates org.example.CustomScriptDefinition -script custom.script1.kts
```

자세한 내용은 [KEEP-75](https://github.com/Kotlin/KEEP/blob/master/proposals/scripting-support.md)를 참조하세요.

## 다음 단계 {id="what-s-next"}

[Kotlin/JVM 기반 콘솔 애플리케이션 생성](jvm-get-started.md).