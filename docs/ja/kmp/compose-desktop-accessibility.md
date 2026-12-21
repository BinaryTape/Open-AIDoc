[//]: # (title: デスクトップアクセシビリティ機能のサポート)

Compose Multiplatform は [Jetpack Compose](https://developer.android.com/jetpack/compose) をベースに構築されており、ほとんどのアクセシビリティ機能をすべてのプラットフォーム共通のコードで利用できます。デスクトップにおけるアクセシビリティサポートの現状は以下の通りです：

| プラットフォーム | アクセシビリティのステータス     |
|------------------|----------------------------------|
| macOS            | 完全サポート                     |
| Windows          | Java Access Bridge 経由でサポート |
| Linux            | 未サポート                       | 

## Windows でのアクセシビリティの有効化 {id="enabling-accessibility-on-windows"}

Windows でのアクセシビリティは Java Access Bridge を介して提供されますが、デフォルトでは無効になっています。
Windows でアクセシビリティ機能を開発するには、次のコマンドを実行して Java Access Bridge を有効にします：

```Console
%\JAVA_HOME%\bin\jabswitch.exe /enable
```

[//]: # (TODO remove this workaround when CMP-373 is fixed)

アクセシビリティ機能を含むネイティブディストリビューションを作成するには、`modules` DSL メソッドを使用して `jdk.accessibility` モジュールを追加します：

```kotlin
compose.desktop {
    application {
        nativeDistributions {
            modules("jdk.accessibility")
        }
    }
}
```

## 例：セマンティクスルールを設定したカスタムボタン {id="example-custom-button-with-semantic-rules"}

カスタムボタンを備え、スクリーンリーダーツール向けの説明テキストを指定したシンプルなアプリを作成してみましょう。
スクリーンリーダーを有効にすると、ボタンの説明から「Click to increment value」というテキストが読み上げられます：

```kotlin
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.material.Text
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.*
import androidx.compose.ui.window.*

fun main() = singleWindowApplication(
    title = "Custom Button", state = WindowState(size = DpSize(300.dp, 200.dp))
) {
    var count by remember { mutableStateOf(0) }

    Box(modifier = Modifier.padding(50.dp)) {
        Box(modifier = Modifier
            .background(Color.LightGray)
            .fillMaxSize()
            .clickable { count += 1 }
            // コンテンツからのテキストを使用
            .semantics(mergeDescendants = true) {
                // UI 要素のタイプを割り当て
                role = Role.Button
                // ボタンにヘルプテキストを追加
                contentDescription = "Click to increment value"
            }
        ) {
            val text = when (count) {
                0 -> "Click Me!"
                1 -> "Clicked"
                else -> "Clicked $count times"
            }
            Text(text, modifier = Modifier.align(Alignment.Center), fontSize = 24.sp)
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title=".clickable { count += 1 } .semantics(mergeDescendants = true)"}

macOS でアプリケーション内の要素のアクセシビリティ情報をテストするには、[Accessibility Inspector](https://developer.apple.com/documentation/accessibility/accessibility-inspector)（**Xcode** | **Open Developer Tool** | **Accessibility Inspector**）を使用できます：

<img src="compose-desktop-accessibility-macos.png" alt="Accessibility inspector on mcOS" width="700"/>

Windows では、[JAWS](https://www.freedomscientific.com/Products/Blindness/JAWS) の **Show Speech History** 機能や、[NVDA](https://www.nvaccess.org/) の **スピーチビューアー (Speech Viewer)** を使用できます：

<img src="compose-desktop-accessibility.png" alt="Accessibility on Windows" width="600"/>

詳細な例については、[Jetpack Compose のアクセシビリティ](https://developer.android.com/develop/ui/compose/accessibility) ガイドを参照してください。

## 次のステップ {id="what-s-next"}

[その他のデスクトップコンポーネント](https://github.com/JetBrains/compose-multiplatform/tree/master/tutorials#desktop) に関するチュートリアルをご覧ください。