[//]: # (title: 앱에서 멀티플랫폼 리소스 사용하기)
<web-summary>Compose Multiplatform에서 이미지, 문자열, 폰트 및 원시(raw) 파일에 접근하는 방법과 리소스를 다른 라이브러리에 전달하는 방법을 알아봅니다.</web-summary>

<show-structure depth="2"/>

[프로젝트에 리소스를 설정](compose-multiplatform-resources-setup.md)한 후 프로젝트를 빌드하면 리소스에 대한 접근을 제공하는 특별한 `Res` 클래스가 생성됩니다.
`Res` 클래스와 모든 리소스 접근자(accessor)를 다시 생성하려면 프로젝트를 다시 빌드하거나 IDE에서 프로젝트를 다시 가져오세요(re-import).

그 후, 생성된 클래스를 사용하여 코드나 외부 라이브러리에서 설정된 멀티플랫폼 리소스에 접근할 수 있습니다.

다음 주제에 대한 자세한 내용을 계속 읽어보세요.

* [생성된 `Res` 클래스 및 접근자 임포트하기](#importing-the-generated-class)
* [접근자 클래스 생성 커스터마이징](#customizing-accessor-class-generation): public으로 만들기, 이름 변경하기, 패키지 할당하기 또는 생성 시점 제어하기
* 특정 리소스 유형 다루기: [이미지](#images), [아이콘](#icons), [문자열](#strings), [폰트](#fonts), [원시 파일](#raw-files)
* [문자열 ID로 매핑된 리소스 접근하기](#generated-maps-for-resources-and-string-ids)
* [멀티플랫폼 리소스를 Android 애셋으로 사용하기](#compose-multiplatform-resources-as-android-assets)
* 웹 전용 리소스 처리:
  * 브라우저 기능 및 preload API를 사용한 [리소스 프리로딩](compose-web-resources.md#preloading-of-resources-for-web-targets)
  * 누락된 문자에 대한 [자동 폰트 폴백(fallback)](compose-web-resources.md#automatic-font-fallback)
  * [웹 리소스 캐싱](compose-web-resources.md#caching-web-resources)
* 외부 리소스 다루기: 
  [외부 라이브러리 리소스](#accessing-multiplatform-resources-from-external-libraries),
  [원격 파일](#remote-files), 
  [Java 리소스](#using-java-resources)

## 생성된 클래스 임포트하기 {id="importing-the-generated-class"}

준비된 리소스를 사용하려면 다음과 같이 생성된 클래스를 임포트합니다.

```kotlin
import project.shared.generated.resources.Res
import project.shared.generated.resources.example_image
```

각 항목의 의미는 다음과 같습니다.
* `project`는 프로젝트의 이름입니다.
* `shared`는 리소스 디렉터리를 배치한 모듈입니다.
* `Res`는 생성된 클래스의 기본 이름입니다.
* `example_image`는 `composeResources/drawable` 디렉터리에 있는 이미지 파일의 이름입니다(예: `example_image.png`).

이 패키지에는 `Res` 및 리소스 접근자 외에도 `allDrawableResources`와 같이 문자열 ID로 리소스에 접근하기 위한 [생성된 맵](#generated-maps-for-resources-and-string-ids)도 포함되어 있습니다.

## 접근자 클래스 생성 커스터마이징 {id="customizing-accessor-class-generation"}

Gradle 설정을 사용하여 생성된 클래스를 커스터마이징할 수 있습니다.

`build.gradle.kts` 파일의 `compose.resources {}` 블록에서 프로젝트에 클래스가 생성되는 방식에 영향을 주는 여러 설정을 지정할 수 있습니다.

```kotlin
compose.resources {
    publicResClass = true
    packageOfResClass = "me.sample.library.resources"
    nameOfResClass = "MyRes"
    generateResClass = always
}
```

* `publicResClass` – `true`인 경우 생성된 클래스를 public으로 만듭니다. 기본값은 [internal](https://kotlinlang.org/docs/visibility-modifiers.html)입니다.
* `packageOfResClass` – 생성된 클래스를 특정 패키지에 할당합니다. 기본적으로 Compose Multiplatform은 클래스를 `{group name}.{module name}.generated.resources` 패키지에 할당합니다.
* `nameOfResClass` – 생성된 클래스의 이름을 변경합니다. 기본 이름은 `Res`입니다.
* `generateResClass` – 클래스가 생성되는 시점을 제어합니다.
  * `auto` – 기본값으로, 현재 프로젝트에 리소스 라이브러리에 대한 명시적인 `implementation` 또는 `api` 의존성이 있는 경우에만 클래스를 생성합니다.
  * `always` – 클래스를 무조건 생성합니다. 이는 리소스 라이브러리를 전이적으로만(transitively) 사용할 수 있는 경우에 유용할 수 있습니다.
  * `never` – 클래스 생성을 비활성화합니다.

## 리소스 사용법 {id="resource-usage"}

### 이미지 {id="images"}

드로어블(drawable) 리소스에 단순 이미지, 래스터화된 이미지 또는 XML 벡터 형태로 접근할 수 있습니다.
SVG 이미지는 Android를 **제외한** 모든 플랫폼에서 지원됩니다.

> SVG 이미지가 `commonMain`에 배치되어 있으면 프로젝트가 Android용으로 빌드되기는 하지만, 런타임에 앱에서 `Android platform doesn't support SVG format` 메시지와 함께 `IllegalStateException`이 발생합니다.
> 
> [데모 프로젝트](https://github.com/JetBrains/compose-multiplatform/tree/master/components/resources/demo)처럼 커스텀 `nonAndroidMain` 소스 세트와 같이 Android용으로 컴파일되지 않는 소스 세트의 `composeResources/drawable` 디렉터리에 SVG 이미지를 배치하세요.
>
{style="note"}

* 드로어블 리소스에 `Painter` 이미지로 접근하려면 `painterResource()` 함수를 사용하세요.

  ```kotlin
  @Composable
  fun painterResource(resource: DrawableResource): Painter {...}
  ```
  
  예시:

  ```kotlin
  Image(
      painter = painterResource(Res.drawable.my_image),
      contentDescription = null
  )
  ```

  * `painterResource()`는 웹을 제외한 모든 타깃에서 동기식으로 작동합니다. 웹 타깃의 경우 첫 번째 컴포지션에 빈 `Painter`를 반환하며, 이후 리컴포지션에서 로드된 이미지로 대체됩니다.

    Compose Multiplatform 1.13.0부터는 실험적 suspend 함수인 `awaitPendingResourceStateLoads()`를 호출하여 스크린샷 테스트 등에서 대기 중인 모든 비동기 리소스 로드가 완료될 때까지 기다릴 수 있습니다. 실패하거나 취소된 로드도 완료된 것으로 간주됩니다.

  * `painterResource()`는 `.png`, `.jpg`, `.bmp`, `.webp`와 같은 래스터 이미지 포맷의 경우 `BitmapPainter`를 로드하고, Android XML 벡터 드로어블 포맷의 경우 `VectorPainter`를 로드합니다.

    XML 벡터 드로어블은 Android 리소스에 대한 외부 참조를 지원하지 않는다는 점을 제외하면 [Android용 포맷](https://developer.android.com/reference/android/graphics/drawable/VectorDrawable)과 동일합니다.

* 드로어블 리소스에 `ImageBitmap` 래스터 이미지로 접근하려면 `imageResource()` 함수를 사용하세요.

  ```kotlin
  @Composable
  fun imageResource(resource: DrawableResource): ImageBitmap {...}
  ```

  예시:

  ```kotlin
  Image(
      bitmap = imageResource(Res.drawable.my_image),
      contentDescription = null
  )
  ```
  
* 드로어블 리소스에 `ImageVector` XML 벡터로 접근하려면 `vectorResource()` 함수를 사용하세요.

  ```kotlin
  @Composable
  fun vectorResource(resource: DrawableResource): ImageVector {...}
  ```

  예시:

  ```kotlin
  Image(
      imageVector = vectorResource(Res.drawable.ic_sample_icon),
      contentDescription = null
  )
  ```

#### 캔버스에 이미지 그리기 {id="drawing-images-on-a-canvas"}

`Image()` 컴포저블로 표시하는 대신 리소스 이미지를 직접 그리려면, `ImageBitmap` 또는 `ImageVector`로 로드한 후 `DrawScope`에서 사용하세요.

* `ImageBitmap`을 그리려면 `DrawScope.drawImage()`를 사용합니다.
* `ImageVector`를 그리려면 `rememberVectorPainter()`로 `Painter`를 생성하고 `Painter.draw()`를 사용합니다.

`DrawScope`에서의 오프셋과 크기는 픽셀 단위로 지정합니다.

```kotlin
import androidx.compose.foundation.Canvas
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.vector.rememberVectorPainter

val myImageRaster = imageResource(Res.drawable.my_image_raster)
val myImageVectorPainter = rememberVectorPainter(vectorResource(Res.drawable.my_image_vector))

Canvas(modifier = Modifier.fillMaxSize()) {
    // 람다 내부에서 `this`는 `drawImage()` 및 `translate()`를 제공하는
    // `DrawScope`의 인스턴스입니다.
    drawImage(image = myImageRaster, topLeft = Offset(20f, 20f))
    translate(left = 20f, top = myImageRaster.height + 40f) {
        // `Painter.draw()` 함수는 `DrawScope`와 `Painter` 모두를 수신 객체로 사용합니다.
        with(myImageVectorPainter) {
            draw(Size(200f, 200f))
        }
    }
}
```

### 아이콘 {id="icons"}

Material Symbols 라이브러리의 벡터 Android XML 아이콘을 사용할 수 있습니다.

1. [Google Fonts Icons](https://fonts.google.com/icons) 갤러리를 열고, 아이콘을 선택한 후 Android 탭으로 이동하여 **Download**를 클릭합니다.

2. 다운로드한 XML 아이콘 파일을 멀티플랫폼 리소스의 `drawable` 디렉터리에 추가합니다.

3. XML 아이콘 파일을 열고 `android:fillColor`를 `#000000`으로 설정합니다.
   Compose Multiplatform은 16진수 색상 값만 지원합니다. `@android:color/white`와 같은 Android 리소스 참조는 `java.lang.IllegalArgumentException: Invalid color value` 오류와 함께 앱 비정상 종료를 유발합니다.

   Compose Multiplatform은 `android:tint` 속성도 무시합니다.
   아이콘 색상을 조정하려면 아래와 같이 `Image.colorFilter` 매개변수를 사용하세요.

   <compare>
        <code-block lang="xml" code="            &lt;vector xmlns:android=&quot;...&quot;&#10;                android:width=&quot;24dp&quot;&#10;                android:height=&quot;24dp&quot;&#10;                android:viewportWidth=&quot;960&quot;&#10;                android:viewportHeight=&quot;960&quot;&#10;                android:tint=&quot;?attr/colorControlNormal&quot;&gt;&#10;                &lt;path&#10;                    android:fillColor=&quot;@android:color/white&quot;&#10;                    android:pathData=&quot;...&quot;/&gt;&#10;            &lt;/vector&gt;"/>
        <code-block lang="xml" code="            &lt;vector xmlns:android=&quot;...&quot;&#10;                android:width=&quot;24dp&quot;&#10;                android:height=&quot;24dp&quot;&#10;                android:viewportWidth=&quot;960&quot;&#10;                android:viewportHeight=&quot;960&quot;&gt;&#10;   &#10;                &lt;path&#10;                    android:fillColor=&quot;#000000&quot;&#10;                    android:pathData=&quot;...&quot;/&gt;&#10;            &lt;/vector&gt;"/>
   </compare>
   
4. 프로젝트를 빌드하여 리소스 접근자를 생성하거나, [Kotlin Multiplatform IDE 플러그인](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)이 이를 자동으로 처리하도록 합니다.

다음은 Compose Multiplatform 코드에서 아이콘에 접근하고 `colorFilter` 매개변수를 사용하여 색상을 조정하는 방법의 예입니다.

```kotlin
Image(
    painter = painterResource(Res.drawable.ic_sample_icon),
    contentDescription = "Sample icon",
    modifier = Modifier.size(24.dp),
    colorFilter = ColorFilter.tint(Color.Blue)
)
```

### 문자열 {id="strings"}

모든 문자열 리소스는 `composeResources/values` 디렉터리의 XML 파일에 저장합니다.
각 파일의 모든 항목에 대해 정적 접근자가 생성됩니다.

다양한 로캘(locale)에 맞게 문자열을 현지화하는 방법은 [문자열 현지화 가이드](compose-localize-strings.md)를 참조하세요.

#### 단순 문자열 {id="simple-strings"}

단순 문자열을 저장하려면 XML에 `<string>` 요소를 추가합니다.

```XML
<resources>
    <string name="app_name">My awesome app</string>
    <string name="title">Some title</string>
</resources>
```

문자열 리소스를 `String`으로 가져오려면 다음 코드를 사용합니다.

<Tabs>
<TabItem title= "컴포저블 코드에서">

```kotlin
@Composable
fun stringResource(resource: StringResource): String {...}

@Composable
fun stringResource(resource: StringResource, vararg formatArgs: Any): String {...}
```

예시:

```kotlin
Text(stringResource(Res.string.app_name))
```

</TabItem>
<TabItem title= "비컴포저블 코드에서">

```kotlin
suspend fun getString(resource: StringResource): String

suspend fun getString(resource: StringResource, vararg formatArgs: Any): String
```

예시:

```kotlin
coroutineScope.launch {
    val appName = getString(Res.string.app_name)
}
```

</TabItem>
</Tabs>

문자열 리소스에는 다음과 같은 특수 기호를 사용할 수 있습니다.

* `\n` – 줄 바꿈
* `\t` – 탭 기호
* `\uXXXX` – 특정 유니코드 문자

[Android 문자열](https://developer.android.com/guide/topics/resources/string-resource#escaping_quotes)에서처럼 "@"나 "?" 같은 특수 XML 문자를 이스케이프할 필요가 없습니다.

> [Kotlin Multiplatform 플러그인](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)이 설치된 IDE에서는 Emmet 스타일의 단축 문법을 사용하여 XML 파일에서 직접 문자열 리소스, 문자열 배열 및 복수형(plurals)을 추가할 수 있습니다.
> 
> `strings.xml`에서 약어를 입력하고 **Tab**을 누르면 문자열 태그로 확장됩니다.
> * `test` → `<string name="test"></string>`
> * `test{Example}` 또는 `s.test{Example}` → `<string name="test">Example</string>`
>
{style="tip"}

#### 문자열 템플릿 {id="string-templates"}

현재 문자열 리소스의 인자에 대한 기본 지원이 제공됩니다.
템플릿을 생성할 때는 문자열 내에 인자를 배치하기 위해 `%<number>` 형식을 사용하고, 단순 텍스트가 아닌 변수 플레이스홀더임을 나타내기 위해 `$d` 또는 `$s` 접미사를 포함합니다.
예시:

```XML
<resources>
    <string name="str_template">Hello, %2$s! You have %1$d new messages.</string>
</resources>
```

문자열 템플릿 리소스를 만들고 임포트한 후에는 올바른 순서로 플레이스홀더에 인자를 전달하여 참조할 수 있습니다.

```kotlin
Text(stringResource(Res.string.str_template, 100, "User_name"))
```

`$s`와 `$d` 접미사 사이에는 차이가 없으며, 다른 접미사는 지원되지 않습니다.
리소스 문자열에 `%1$s` 플레이스홀더를 배치하여 소수를 표시하는 데 사용할 수도 있습니다. 예를 들면 다음과 같습니다.

```XML
<resources>
    <string name="price">Price: %1$s</string>
</resources>
```

```kotlin
Text(stringResource(Res.string.price, 100.1f))
// "Price: 100.1"
```

> [Kotlin Multiplatform 플러그인](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)이 설치된 IDE에서는 플레이스홀더용으로 `%1$s`나 `%2$d`를 직접 입력하는 대신 인라인 숫자 단축키를 사용할 수 있습니다.
> 예를 들어 문자열 값 내에 `1` 또는 `1s`를 입력하면 `%1$s`로 확장됩니다.
> 마찬가지로 `2d`를 입력하면 `%2$d`로 확장됩니다.
> 
{style="tip"}

#### 문자열 배열 {id="string-arrays"}

관련된 문자열들을 배열로 그룹화하여 `List<String>` 객체로 자동 접근할 수 있습니다.

```XML
<resources>
    <string name="app_name">My awesome app</string>
    <string name="title">Some title</string>
    <string-array name="str_arr">
        <item>item \u2605</item>
        <item>item \u2318</item>
        <item>item \u00BD</item>
    </string-array>
</resources>
```

해당 목록을 가져오려면 다음 코드를 사용합니다.

<Tabs>
<TabItem title= "컴포저블 코드에서">

```kotlin
@Composable
fun stringArrayResource(resource: StringArrayResource): List<String> {...}
```

예시:

```kotlin
val arr = stringArrayResource(Res.array.str_arr)
if (arr.isNotEmpty()) Text(arr[0])
```

</TabItem>
<TabItem title= "비컴포저블 코드에서">

```kotlin
suspend fun getStringArray(resource: StringArrayResource): List<String>
```

예시:

```kotlin
coroutineScope.launch {
    val items = getStringArray(Res.array.str_arr)
}
```

</TabItem>
</Tabs>

> [Kotlin Multiplatform 플러그인](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)이 설치된 IDE에서는 Emmet 스타일의 문법을 사용하여 문자열 배열을 빠르게 정의할 수 있습니다.
> `string-array`, `sa` 또는 `>` 연산자를 사용하여 빈 배열 템플릿을 생성하세요.
> 미리 정의된 항목 수와 시작 텍스트가 있는 이름 지정된 배열의 경우, `test>2{Hello}`를 입력하고 **Tab**을 누르면 됩니다.
> ```xml
> <string-array name="test">
>    <item>Hello</item>
>    <item>Hello</item>
> </string-array>
> ```
>
{style="tip"}

#### 복수형(Plurals) {id="plurals"}

UI에 어떤 것의 수량을 표시할 때, 프로그래밍 방식으로 별개의 문자열을 만들지 않고도 동일한 항목의 수량에 따른 문법적 일치(예: 영어의 one _book_, many _books_ 등)를 지원하고 싶을 수 있습니다.

Compose Multiplatform의 개념과 기본 구현은 Android의 수량 문자열(quantity strings)과 동일합니다.
프로젝트에서 복수형을 사용하는 모범 사례와 세부 사항에 대한 자세한 내용은 [Android 문서](https://developer.android.com/guide/topics/resources/string-resource#Plurals)를 참조하세요.

* 지원되는 변형(variants)은 `zero`, `one`, `two`, `few`, `many`, `other`입니다.
  모든 언어에서 모든 변형이 고려되는 것은 아닙니다. 예를 들어 영어의 경우 `zero`는 1을 제외한 다른 모든 복수형과 동일하므로 무시됩니다.
  해당 언어에서 실제로 요구하는 구분이 무엇인지 파악하려면 언어 전문가의 도움을 받으세요.
* 사용자 경험을 저해하지 않는다면 "Books: 1"과 같이 수량 중립적인 표현을 사용하여 수량 문자열을 피하는 방법도 종종 가능합니다.

복수형을 정의하려면 `composeResources/values` 디렉터리에 있는 `.xml` 파일에 `<plurals>` 요소를 추가합니다.
`plurals` 컬렉션은 XML 파일 이름이 아닌 name 속성을 사용하여 참조되는 단순 리소스입니다.
따라서 하나의 `<resources>` 요소 아래에 있는 단일 XML 파일에서 `plurals` 리소스를 다른 단순 리소스와 결합할 수 있습니다.

```xml
<resources>
    <string name="app_name">My awesome app</string>
    <string name="title">Some title</string>
    <plurals name="new_message">
        <item quantity="one">%1$d new message</item>
        <item quantity="other">%1$d new messages</item>
    </plurals>
</resources>
```

복수형에 `String`으로 접근하려면 다음 코드를 사용합니다.

<Tabs>
<TabItem title= "컴포저블 코드에서">

```kotlin
@Composable
// `quantity`는 문법적 형태를 선택합니다
fun pluralStringResource(resource: PluralStringResource, quantity: Int): String {...}

@Composable
// `formatArgs`는 `%1$d` 플레이스홀더를 대체할 실제 값을 설정합니다
fun pluralStringResource(resource: PluralStringResource, quantity: Int, vararg formatArgs: Any): String {...}
```

예시:

```kotlin
Text(pluralStringResource(Res.plurals.new_message, 1, 1))
```

</TabItem>
<TabItem title= "비컴포저블 코드에서">

```kotlin
// `quantity`는 문법적 형태를 선택합니다
suspend fun getPluralString(resource: PluralStringResource, quantity: Int): String

// `formatArgs`는 `%1$d` 플레이스홀더를 대체할 실제 값을 설정합니다
suspend fun getPluralString(resource: PluralStringResource, quantity: Int, vararg formatArgs: Any): String
```

예시:

```kotlin
coroutineScope.launch {
    val message = getPluralString(Res.plurals.new_message, 1, 1)
}
```

</TabItem>
</Tabs>

> [Kotlin Multiplatform 플러그인](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)이 설치된 IDE에서는 Emmet 스타일의 문법을 사용하여 복수형 리소스를 생성할 수 있습니다.
> 예를 들어 `plurals`, `p` 또는 `:`를 사용하여 기본 빈 문자열 템플릿을 생성합니다.
> 
> `values-en/strings.xml`에서 작업하는 경우, IDE가 로캘과 필요한 수량을 자동으로 감지하고 영어에는 `one`과 `other`만 필요하다는 것을 인식합니다.
> `p.test` 또는 `plurals.test`를 입력하고 **Tab**을 누르면 약어가 `plurals` 블록으로 확장됩니다.
> ```xml
> <plurals name="test">
>     <item quantity="one"></item>
>     <item quantity="other"></item>
> </plurals>
> ```
>
{style="tip"}

#### 비컴포저블 코드에서 환경별 문자열 사용하기 {id="environment-specific-strings-in-non-composable-code"}

비컴포저블 코드에서도 시스템 환경에 따라 서로 다른 문자열 리소스를 로드할 수 있습니다.
`getString()`, `getStringArray()`, `getPluralString()` 함수에는 첫 번째 매개변수로 `ResourceEnvironment`를 받는 오버로드가 있습니다.

환경 정보를 가져오려면 다음 함수 중 하나를 사용합니다.

* `getSystemResourceEnvironment()`는 현재 시스템 설정을 기반으로 한 환경을 반환합니다.

  ```kotlin
  coroutineScope.launch {
      val appName = getString(getSystemResourceEnvironment(), Res.string.app_name)
  }
  ```

  `getString()`, `getStringArray()`, `getPluralString()`은 기본적으로 이 함수를 사용합니다.

* `rememberResourceEnvironment()`는 [앱에서 재정의된 설정](compose-resource-environment.md)을 포함하여 현재 컴포지션의 환경을 반환합니다.
  이 함수는 컴포저블 함수이므로 컴포저블 코드에서 호출하고 그 결과를 비컴포저블 코드(예: 코루틴)로 전달하세요.

  ```kotlin
  val environment = rememberResourceEnvironment()

  LaunchedEffect(environment) {
      val appName = getString(environment, Res.string.app_name)
  }
  ```

### 폰트 {id="fonts"}

커스텀 폰트는 `composeResources/font` 디렉터리에 저장합니다.
Compose Multiplatform은 모든 플랫폼에서 TTF, OTF, TTC 및 가변 폰트(variable font) 포맷을 지원합니다.

WOFF 및 WOFF2는 웹과 iOS에서 사용할 수 있습니다.
데스크톱의 경우 빌드 대상 타깃이 아니라 앱을 실행하는 운영체제에 따라 지원 여부가 결정됩니다. 즉, macOS에서 작동하는 WOFF 또는 WOFF2 폰트가 Windows나 Linux에서는 로드되지 않을 수 있습니다.
폰트 포맷이 지원되지 않을 때 Compose Multiplatform은 오류를 보고하지 않고 기본 폰트를 대신 사용합니다.

폰트를 `Font` 타입으로 로드하려면 `Font()` 컴포저블 함수를 사용하세요.

```kotlin
@Composable
fun Font(
    resource: FontResource,
    weight: FontWeight = FontWeight.Normal,
    style: FontStyle = FontStyle.Normal,
    variationSettings: FontVariation.Settings = FontVariation.Settings(weight, style)
): Font
```

예시:

```kotlin
@Composable
private fun InterTypography(): Typography {
    val interFont = FontFamily(
        Font(Res.font.Inter_24pt_Regular, FontWeight.Normal),
        Font(Res.font.Inter_24pt_SemiBold, FontWeight.Bold),
    )

    return with(MaterialTheme.typography) {
        copy(
            titleLarge = titleLarge.copy(fontFamily = interFont, fontWeight = FontWeight.Bold),
            bodyLarge = bodyLarge.copy(fontFamily = interFont, fontWeight = FontWeight.Normal),
            // 동일한 방식으로 다른 텍스트 스타일에도 폰트 패밀리를 적용합니다
        )
    }
}
```

> `Font()`는 컴포저블 함수이므로 반드시 컴포지션 내부에서 호출해야 합니다.
> `Font()`를 사용하는 `FontFamily`, `TextStyle`, `Typography` 객체는 `@Composable` 함수 내부에서 생성하세요.
>
{style="note"}

이모지나 아랍어 문자와 같은 특수 문자는 필요에 따라 필수 Noto 폰트를 다운로드하는 [자동 폰트 폴백(fallback)](compose-web-resources.md#automatic-font-fallback)을 통해 웹 타깃에서 자동으로 지원됩니다.

어떤 폰트를 사용할지 완벽하게 제어해야 하는 경우, 특정 폰트를 번들로 묶어 [preload API](compose-web-resources.md#preload-resources-using-the-compose-multiplatform-preload-api)를 통해 수동으로 등록하세요.

### 원시 파일 {id="raw-files"}

모든 원시(raw) 파일을 바이트 배열로 로드하려면 `Res.readBytes(path)` 함수를 사용합니다.

```kotlin
suspend fun readBytes(path: String): ByteArray
```

`composeResources/files` 디렉터리에 원시 파일을 배치하고 그 안에 원하는 계층 구조를 생성할 수 있습니다.

예를 들어 원시 파일에 접근하려면 다음 코드를 사용합니다.

<Tabs>
<TabItem title= "컴포저블 코드에서">

```kotlin
var bytes by remember {
    mutableStateOf(ByteArray(0))
}
LaunchedEffect(Unit) {
    bytes = Res.readBytes("files/myDir/someFile.bin")
}
Text(bytes.decodeToString())
```

</TabItem>
<TabItem title= "비컴포저블 코드에서">

```kotlin
coroutineScope.launch {
    val bytes = Res.readBytes("files/myDir/someFile.bin")
}
```

</TabItem>
</Tabs>

#### 바이트 배열을 이미지로 변환하기 {id="convert-byte-arrays-into-images"}

읽고 있는 파일이 비트맵(JPEG, PNG, BMP, WEBP) 또는 XML 벡터 이미지인 경우, `decodeToImageBitmap()` 또는 `decodeToImageVector()` 함수를 사용하여 `Image()` 컴포저블에 적합한 이미지 객체로 변환할 수 있습니다.

[원시 파일](#raw-files) 섹션에 표시된 대로 원시 파일에 접근한 다음, 그 결과를 컴포저블에 전달합니다. 디코딩하기 전에 바이트가 로드되었는지 확인하세요. 빈 바이트 배열을 디코딩하면 예외가 발생합니다.

```kotlin
var bytesBitmap by remember { mutableStateOf(ByteArray(0)) }
var bytesVector by remember { mutableStateOf(ByteArray(0)) }
LaunchedEffect(Unit) {
    bytesBitmap = Res.readBytes("files/example.png")
    bytesVector = Res.readBytes("files/example.xml")
}

if (bytesBitmap.isNotEmpty()) {
    Image(bytesBitmap.decodeToImageBitmap(), null)
}

if (bytesVector.isNotEmpty()) {
    Image(bytesVector.decodeToImageVector(LocalDensity.current), null)
}
```

Android를 제외한 모든 플랫폼에서는 SVG 파일을 `Painter` 객체로 변환할 수도 있습니다.

```kotlin
var bytesSvg by remember { mutableStateOf(ByteArray(0)) }
LaunchedEffect(Unit) {
    bytesSvg = Res.readBytes("files/example.svg")
}
if (bytesSvg.isNotEmpty()) {
    Image(bytesSvg.decodeToSvgPainter(LocalDensity.current), null)
}
```

`decodeToSvgPainter()` 함수는 Android에 존재하지 않으므로 `commonMain`에서는 사용할 수 없습니다. Android용으로 컴파일되지 않는 소스 세트에서 호출하거나 `expect`/`actual` 메커니즘을 사용하세요.

### 리소스 및 문자열 ID에 대한 생성된 맵 {id="generated-maps-for-resources-and-string-ids"}

접근 편의성을 위해 Compose Multiplatform은 리소스 파일 이름을 문자열 ID로 매핑하기도 합니다.

```kotlin
val Res.allDrawableResources: Map<String, DrawableResource>
val Res.allStringResources: Map<String, StringResource>
val Res.allStringArrayResources: Map<String, StringArrayResource>
val Res.allPluralStringResources: Map<String, PluralStringResource>
val Res.allFontResources: Map<String, FontResource>
```

Compose Multiplatform은 원시 파일에 대한 맵은 생성하지 않습니다.

매핑된 리소스를 컴포저블에 전달하는 예시:

```kotlin
import project.shared.generated.resources.allDrawableResources
// ...

// 키는 확장자를 제외하고 하이픈을 밑줄로 대체한 파일 이름입니다.
// 예를 들어 `compose-multiplatform.xml`은 `compose_multiplatform` 키로 접근할 수 있습니다.
//
// 문자열, 문자열 배열, 복수형의 경우 키는 `name` 속성의 값입니다.
Res.allDrawableResources["compose_multiplatform"]?.let { resource ->
    Image(painterResource(resource), null)
}
```

Compose Multiplatform은 `Res` 클래스와 동일한 패키지에 있는 확장 프로퍼티(extension property)로 맵을 생성합니다.
맵을 명시적으로 임포트하세요.

맵은 `Res` 클래스와 동일한 가시성을 가지므로, [`publicResClass`](#customizing-accessor-class-generation)를 `true`로 설정하지 않는 한 internal입니다.

### Android 애셋으로서의 Compose Multiplatform 리소스 {id="compose-multiplatform-resources-as-android-assets"}

모든 멀티플랫폼 리소스는 Android 애셋(assets)으로 패키징됩니다.
덕분에 Android Studio에서 Android 소스 세트의 Compose Multiplatform 컴포저블에 대한 미리보기(preview)를 생성할 수 있습니다.

> Android Studio 미리보기는 Android 소스 세트에 있는 컴포저블에 대해서만 지원됩니다.
> 또한 사용 중인 Compose Multiplatform 버전과 [호환되는](compose-compatibility-and-versioning.md) 버전의 Android Gradle 플러그인이 필요합니다.
>
{style="warning"}

멀티플랫폼 리소스를 Android 애셋으로 사용하면, 리소스가 단순 경로(예: `Res.getUri("files/index.html")`)로 도달할 수 있으므로 Android의 WebView 및 미디어 플레이어 컴포넌트에서 직접 접근하는 것도 가능해집니다.

다음은 리소스 이미지 링크가 포함된 리소스 HTML 페이지를 표시하는 Android 컴포저블의 예입니다.

```kotlin
// androidMain/kotlin/com/example/webview/ResourceWebView.kt
@Composable
@Preview
fun ResourceWebView() {
    MaterialTheme {
        val uri = Res.getUri("files/webview/index.html")

        // 전체 화면 레이아웃으로 AndroidView 내에 WebView를 추가합니다.
        AndroidView(factory = {
            WebView(it).apply {
                layoutParams = ViewGroup.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT
                )
            }
        }, update = {
            it.loadUrl(uri)
        })
    }
}
```
{initial-collapse-state="collapsed" collapsible="true"  collapsed-title="AndroidView(factory = { WebView(it).apply"}

이 예시는 다음의 간단한 HTML 파일과 함께 작동합니다.

```html
<html>
<header>
    <title>
        Cat Resource
    </title>
</header>
<body>
    <img src="cat.jpg">
</body>
</html>
```
{initial-collapse-state="collapsed" collapsible="true"  collapsed-title="<title>Cat Resource</title>"}

이 예시의 두 리소스 파일은 모두 `commonMain` 소스 세트에 있습니다.

![composeResources 디렉터리의 파일 구조](compose-resources-android-webview.png){width="230"}

## 다른 라이브러리 및 리소스와의 상호 작용 {id="interaction-with-other-libraries-and-resources"}

### 외부 라이브러리에서 멀티플랫폼 리소스 접근하기 {id="accessing-multiplatform-resources-from-external-libraries"}

프로젝트에 포함된 다른 라이브러리를 사용하여 멀티플랫폼 리소스를 처리하려는 경우, 해당 리소스 파일의 플랫폼별 URI를 다른 API에 전달할 수 있습니다.
플랫폼별 URI를 가져오려면 리소스의 프로젝트 경로를 `Res.getUri()` 함수에 전달합니다.

```kotlin
val uri = Res.getUri("files/myDir/someFile.bin")
```

URI의 형식은 플랫폼에 따라 다릅니다.

| 플랫폼 | URI 예시 |
|----------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Android  | `file:///android_asset/composeResources/<package of the Res class>/files/myDir/someFile.bin` |
| Desktop  | 패키징된 애플리케이션의 경우 `jar:file:/<path to the application JAR>!/composeResources/<package of the Res class>/files/myDir/someFile.bin`, 또는 </br> 테스트 등 리소스가 JAR로 패키징되지 않은 경우 `file:/<path to the resources directory>/composeResources/<package of the Res class>/files/myDir/someFile.bin` |
| iOS      | `file:///<path to the application bundle>/compose-resources/composeResources/<package of the Res class>/files/myDir/someFile.bin` |
| Web      | `<page origin><page path>./composeResources/<package of the Res class>/files/myDir/someFile.bin`, 또는 [커스텀 경로 매핑](compose-multiplatform-resources-setup.md#custom-web-resource-paths)으로 생성된 URL |

웹에서 `Res.getUri()`는 현재 페이지의 경로를 있는 그대로 추가합니다.
페이지 URL이 파일 이름으로 끝나는 경우(예: `https://example.com/index.html`), 기본 경로 매핑을 사용한 결과는 유효한 리소스 URL이 되지 않습니다(`https://example.com/index.html./composeResources/...`).
이 경우 유효한 URL을 얻으려면 `/` 또는 `http`로 시작하는 [커스텀 경로 매핑](compose-multiplatform-resources-setup.md#custom-web-resource-paths)을 사용하세요.

데스크톱에서 `jar:` URI는 애플리케이션 JAR 내부의 파일을 가리킵니다.
JAR 내부의 파일은 `java.io.File` 등을 통해 파일 형태로 직접 열 수는 없지만, `java.net.URI(uri).toURL().openStream()`을 사용하여 URL로 읽을 수 있습니다.
라이브러리에서 파일 경로를 필요로 하는 경우, 먼저 `Res.readBytes()`로 리소스를 읽은 다음 파일에 작성하세요.

리소스가 존재하지 않는 경우 `Res.getUri()`는 Android 및 데스크톱에서 `MissingResourceException`을 발생시킵니다.
iOS 및 웹에서는 경로를 확인하지 않으므로 리소스가 누락되어 있어도 URI를 반환합니다.
iOS 및 웹에서 리소스가 존재하는지 확인하려면 동일한 경로로 `Res.readBytes()`를 호출하세요. 리소스가 없으면 `MissingResourceException`이 발생합니다.

Android 전용 용도의 경우, 멀티플랫폼 리소스는 [Android 애셋으로도 패키징](#compose-multiplatform-resources-as-android-assets)됩니다.

### 원격 파일 {id="remote-files"}

리소스 라이브러리의 맥락에서는 애플리케이션의 일부인 파일만을 리소스로 간주합니다.

전문화된 라이브러리를 사용하여 URL을 통해 인터넷에서 원격 파일을 로드할 수 있습니다.

* [Compose ImageLoader](https://github.com/qdsfdhvh/compose-imageloader)
* [Kamel](https://github.com/Kamel-Media/Kamel)
* [Ktor 클라이언트](https://ktor.io/)

이미지의 바이트를 직접 다운로드하거나 읽은 경우, 리소스 라이브러리의 [디코딩 함수](#convert-byte-arrays-into-images)를 사용하여 이미지로 변환하세요.
데스크톱 애플리케이션에서 네트워크로부터 이미지를 로드하는 예시는 [Compose Multiplatform for Desktop에서 이미지 사용하기](compose-desktop-images.md#loading-images-from-the-file-system-or-the-network) 튜토리얼을 참조하세요.

### Java 리소스 사용하기 {id="using-java-resources"}

Compose Multiplatform에서 Java 리소스를 사용할 수 있지만, 이 경우 생성된 접근자, 멀티모듈 지원, 현지화 등 프레임워크가 제공하는 확장된 기능의 이점을 누릴 수 없습니다.
이러한 잠재력을 온전히 활용하려면 멀티플랫폼 리소스 라이브러리로 완전히 전환하는 것을 고려해 보세요.

해당 구현은 JVM 전용 API를 사용하므로 데스크톱(JVM) 소스 세트에 배치해야 합니다.

```kotlin
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.graphics.painter.BitmapPainter
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.graphics.vector.rememberVectorPainter
import androidx.compose.ui.platform.LocalDensity
import org.jetbrains.compose.resources.decodeToImageBitmap
import org.jetbrains.compose.resources.decodeToImageVector
import org.jetbrains.compose.resources.decodeToSvgPainter

@Composable
internal fun painterResource(
    resourcePath: String
): Painter = when (resourcePath.substringAfterLast(".")) {
    "svg" -> rememberSvgResource(resourcePath)
    "xml" -> rememberVectorXmlResource(resourcePath)
    else -> rememberBitmapResource(resourcePath)
}

@Composable
internal fun rememberBitmapResource(path: String): Painter {
    return remember(path) { BitmapPainter(readResourceBytes(path).decodeToImageBitmap()) }
}

@Composable
internal fun rememberVectorXmlResource(path: String): Painter {
    val density = LocalDensity.current
    val imageVector = remember(density, path) { readResourceBytes(path).decodeToImageVector(density) }
    return rememberVectorPainter(imageVector)
}

@Composable
internal fun rememberSvgResource(path: String): Painter {
    val density = LocalDensity.current
    return remember(density, path) { readResourceBytes(path).decodeToSvgPainter(density) }
}

private object ResourceLoader
private fun readResourceBytes(resourcePath: String): ByteArray =
    ResourceLoader.javaClass.classLoader.getResourceAsStream(resourcePath)
        ?.use { it.readAllBytes() }
        ?: error("Resource not found: $resourcePath")
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="internal fun painterResource(resourcePath: String): Painter"}

> `painterResource(String)` 함수는 `org.jetbrains.compose.resources.painterResource()`와 이름이 동일합니다.
> 의도한 함수가 호출되는지 확인하려면 파일의 임포트(import)를 점검하세요.
>
{style="note"}

## 다음 단계 {id="what-s-next"}

* iOS, Android 및 데스크톱을 타깃으로 하는 Compose Multiplatform 프로젝트에서 리소스를 처리하는 방법을 보여주는 공식 [데모 프로젝트](https://github.com/JetBrains/compose-multiplatform/tree/master/components/resources/demo)를 확인해 보세요.
* 인앱 테마 및 언어와 같은 애플리케이션의 [리소스 환경](compose-resource-environment.md)을 관리하는 방법을 알아보세요.