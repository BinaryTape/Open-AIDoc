[//]: # (title: GraalVM)

[//]: # (title: GraalVM)

<tldr>
<p>
<control>範例專案</control>：<a href="https://github.com/ktorio/ktor-samples/tree/main/graalvm">graalvm</a>
</p>
</tldr>

<web-summary>
Ktor Server 應用程式可以利用 GraalVM 為不同平台建立原生映像。
</web-summary>
<link-summary>
了解如何使用 GraalVM 在不同平台上建立原生映像。
</link-summary>

Ktor Server 應用程式可以利用 [GraalVM](https://graalvm.org) 為不同平台建立原生映像，當然也能享受 GraalVM 帶來的更短啟動時間與其他優勢。

目前，想要利用 GraalVM 的 Ktor Server 應用程式必須使用 CIO 作為[應用程式引擎](server-engines.md)。

## 為 GraalVM 做好準備 {id="prepare-for-graalvm"}

除了安裝 GraalVM 並將安裝目錄新增至系統路徑之外，您還需要準備您的應用程式以打包所有相依性，也就是說您需要建立一個 fat jar。

### 反射配置 {id="reflection-configuration"}

GraalVM 對於使用反射的應用程式有[一些要求](https://www.graalvm.org/22.1/reference-manual/native-image/Reflection/)，而 Ktor 正是這種情況。它要求您提供一個包含特定型別資訊的 [JSON 檔案](https://github.com/ktorio/ktor-samples/blob/main/graalvm/src/main/resources/META-INF/native-image/reflect-config.json)。接著，此配置檔案會作為引數傳遞給 `native-image` 工具。

## 執行 `native-image` 工具 {id="execute-the-native-image-tool"}

fat jar 準備就緒後，唯一需要的步驟就是使用 `native-image` 命令列工具建立原生映像。這也可以透過 [Gradle 外掛程式](https://graalvm.github.io/native-build-tools/0.9.8/gradle-plugin.html)來完成。您可以在[此處](https://github.com/ktorio/ktor-samples/blob/main/graalvm/build.gradle.kts)查看 `build.gradle.kts` 檔案的範例。然而，請注意，某些選項可能會根據所使用的相依性、專案的套件名稱等而有所不同。

## 執行產生的二進制檔 {id="run-the-resulting-binary"}

如果 shell 指令碼執行時沒有任何錯誤，您應該會獲得一個原生應用程式，在此範例中名為 `graal-server`。執行它將啟動 Ktor Server，回應於 `https://0.0.0.0:8080`。

[//]: # (<tldr>)

[//]: # (<var name="example_name" value="deployment-ktor-plugin"/>)

[//]: # (<p>
    <b>程式碼範例</b>:
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>)

[//]: # (</tldr>)

[//]: # ()
[//]: # (<link-summary>)

[//]: # (Ktor Server 應用程式可以利用 GraalVM 為不同平台建立原生映像。)

[//]: # (</link-summary>)

[//]: # ()
[//]: # (Ktor Server 應用程式可以利用 [GraalVM]&#40;https://graalvm.org&#41; 為不同平台建立原生映像，當然也能享受 GraalVM 提供的更快啟動時間及其他優勢。[Ktor Gradle 外掛程式]&#40;https://github.com/ktorio/ktor-build-plugins&#41; 允許您建置專案的 GraalVM 原生映像。)

[//]: # ()
[//]: # (> 目前，想要利用 GraalVM 的 Ktor Server 應用程式必須使用 CIO 作為[應用程式引擎]&#40;Engines.md&#41;。)

[//]: # ()
[//]: # (## 為 GraalVM 做好準備)

[//]: # ()
[//]: # (在建置專案的 GraalVM 原生映像之前，請確保滿足以下先決條件：)

[//]: # (- 已安裝 [GraalVM]&#40;https://www.graalvm.org/docs/getting-started/&#41; 與 [Native Image]&#40;https://www.graalvm.org/reference-manual/native-image/&#41;。)

[//]: # (- 已設定 `GRAALVM_HOME` 與 `JAVA_HOME` 環境變數。)

[//]: # ()
[//]: # (## 設定 Ktor 外掛程式 {id="configure-plugin"})

[//]: # (若要建置原生可執行檔，您需要先設定 Ktor 外掛程式：)

[//]: # (1. 開啟 `build.gradle.kts` 檔案並將外掛程式新增至 `plugins` 區塊：)

[//]: # (   ```kotlin)

[//]: # (   ```)

[//]: # (   {src="snippets/deployment-ktor-plugin/build.gradle.kts" include-lines="1,4-5"})

[//]: # ()
[//]: # (2. 確保已設定[主應用程式類別]&#40;server-dependencies.xml#create-entry-point&#41;：)

[//]: # (   ```kotlin)

[//]: # (   ```)

[//]: # (   {src="snippets/deployment-ktor-plugin/build.gradle.kts" include-lines="7-9"})

[//]: # ()
[//]: # (## 建置並執行原生可執行檔 {id="build"})

[//]: # ()
[//]: # (Ktor 外掛程式提供的 `buildNativeImage` 任務會在 `build/native/nativeCompile` 目錄中產生包含您應用程式的原生可執行檔。)

[//]: # (執行它將啟動 Ktor 伺服器，預設回應於 `https://0.0.0.0:8080`。)