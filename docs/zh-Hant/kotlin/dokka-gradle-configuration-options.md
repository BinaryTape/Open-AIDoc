[//]: # (title: Dokka Gradle 設定選項)

Dokka 提供許多設定選項，以自訂你和讀者的使用體驗。

以下是各設定區段的詳細說明與部分範例。
你也可以找到套用了[所有設定選項](#complete-configuration)的範例。

如需在單專案與多專案組建中套用設定區塊的更多詳細資訊，
請參閱[設定範例](dokka-gradle.md#configuration-examples)。

### 一般設定 {id="general-configuration"}

以下是 Dokka Gradle 外掛程式的一般設定範例：

* 使用最外層的 `dokka {}` DSL 設定。
* 在 DGP 中，你在 `dokkaPublications{}` 區塊中宣告 Dokka 發佈設定。
* 預設的發佈格式為 [`html`](dokka-html.md) 與 [`javadoc`](dokka-javadoc.md)。

* `build.gradle.kts` 檔案的語法與一般的 `.kt` 檔案（例如用於 Kotlin 自訂外掛程式的檔案）不同，因為 Gradle 的 Kotlin DSL 使用了型別安全存取器。

<tabs group="build-script">
<tab title="Gradle Kotlin DSL" group-key="kotlin">

```kotlin
plugins {
    id("org.jetbrains.dokka") version "%dokkaVersion%"
}

dokka {
    dokkaPublications.html {
        moduleName.set(project.name)
        moduleVersion.set(project.version.toString())
        // HTML 文件的標準輸出目錄
        outputDirectory.set(layout.buildDirectory.dir("dokka/html"))
        failOnWarning.set(false)
        suppressInheritedMembers.set(false)
        suppressObviousFunctions.set(true)
        offlineMode.set(false)
        includes.from("packages.md", "extra.md")
        
        // 額外檔案的輸出目錄
        // 當你想要變更輸出目錄並包含額外檔案時，
        // 請使用此區塊代替標準區塊
        outputDirectory.set(rootDir.resolve("docs/api/0.x"))
        
        // 使用 fileTree 新增多個檔案
        includes.from(
            fileTree("docs") {
                include("**/*.md")
            }
        )
    }
}
```

如需更多有關檔案操作的資訊，請參閱 [Gradle 文件](https://docs.gradle.org/current/userguide/working_with_files.html#sec:file_trees)。

</tab>
<tab title="Kotlin custom plugin" group-key="kotlin custom">

```kotlin
// CustomPlugin.kt

import org.gradle.api.Plugin
import org.gradle.api.Project
import org.jetbrains.dokka.gradle.DokkaExtension

abstract class CustomPlugin : Plugin<Project> {
    override fun apply(project: Project) {
        project.plugins.apply("org.jetbrains.dokka")

        project.extensions.configure(DokkaExtension::class.java) { dokka ->
            
            dokka.moduleName.set(project.name)
            dokka.moduleVersion.set(project.version.toString())

            dokka.dokkaPublications.named("html") { publication ->
                // HTML 文件的標準輸出目錄
                publication.outputDirectory.set(project.layout.buildDirectory.dir("dokka/html"))
                publication.failOnWarning.set(true)
                publication.suppressInheritedMembers.set(true)
                publication.offlineMode.set(false)
                publication.suppressObviousFunctions.set(true)
                publication.includes.from("packages.md", "extra.md")

                // 額外檔案的輸出目錄
                // 當你想要變更輸出目錄並包含額外檔案時，
                // 請使用此區塊代替標準區塊
                html.outputDirectory.set(project.rootDir.resolve("docs/api/0.x"))
            }
        }
    }
}
```

</tab>
<tab title="Gradle Groovy DSL" group-key="groovy">

```groovy
plugins {
    id 'org.jetbrains.dokka' version '%dokkaVersion%'
}

dokka {
    dokkaPublications {
        html {
            // 設定一般模組資訊
            moduleName.set(project.name)
            moduleVersion.set(project.version.toString())

            // HTML 文件的標準輸出目錄
            outputDirectory.set(layout.buildDirectory.dir("dokka/html"))

            // Dokka 核心選項
            failOnWarning.set(false)
            suppressInheritedMembers.set(false)
            suppressObviousFunctions.set(true)
            offlineMode.set(false)
            includes.from(files("packages.md", "extra.md"))

            // 額外檔案的輸出目錄
            // 當你想要變更輸出目錄並包含額外檔案時，
            // 請使用此區塊代替標準區塊
            outputDirectory.set(file("$rootDir/docs/api/0.x"))
        }
    }
}
```

</tab>
</tabs>

<deflist collapsible="true">
    <def title="moduleName">
        <p>
           專案文件的顯示名稱。它會顯示在目錄、導覽、標頭和記錄訊息中。在多專案組建中，每個子專案的 <code>moduleName</code> 會用作彙總文件中該子專案的章節標題。
        </p>
        <p>預設值：Gradle 專案名稱</p>
    </def>
    <def title="moduleVersion">
        <p>
            在產生的文件中顯示的子專案版本。
            在單專案組建中，它用作專案版本。
            在多專案組建中，彙總文件時會使用每個子專案的 <code>moduleVersion</code>。
        </p>
        <p>預設值：Gradle 專案版本</p>
    </def>
    <def title="outputDirectory">
        <p>儲存所產生文件的目錄。</p>
        <p>此設定適用於 <code>dokkaGenerate</code> 任務產生的所有文件格式（HTML、Javadoc 等）。</p>
        <p>預設值：<code>build/dokka/html</code></p>
        <p><b>額外檔案的輸出目錄</b></p>
        <p>你可以為單專案和多專案組建指定輸出目錄並包含額外檔案。
           對於多專案組建，
           請在根專案的設定中指定輸出目錄並包含額外檔案。
        </p>
    </def>
    <def title="failOnWarning">
        <p>
            決定在產生文件期間出現警告時，Dokka 是否應讓組建失敗。
            該處理程序會先等待所有錯誤和警告輸出完畢。
        </p>
        <p>此設定與 <code>reportUndocumented</code> 搭配使用效果良好。</p>
        <p>預設值：<code>false</code></p>
    </def>
    <def title="suppressInheritedMembers">
        <p>是否隱藏在特定類別中未被明確覆寫的繼承成員。</p>
        <p>
            注意：
            這會隱藏諸如 <code>equals</code>、<code>hashCode</code> 和 <code>toString</code> 等函式，
            但不會隱藏諸如 <code>dataClass.componentN</code> 和 
            <code>dataClass.copy</code> 等合成函式。
            若要隱藏後者，請使用 <code>suppressObviousFunctions</code>。
        </p>
        <p>預設值：<code>false</code></p>
    </def>
    <def title="suppressObviousFunctions">
        <p>是否隱藏顯而易見的函式（obvious functions）。</p>
        <p>
            若函式符合以下條件，則被視為顯而易見：</p>
            <list>
                <li>
                    繼承自 <code>kotlin.Any</code>、<code>Kotlin.Enum</code>、<code>java.lang.Object</code> 或
                    <code>java.lang.Enum</code>，例如 <code>equals</code>、<code>hashCode</code>、<code>toString</code>。
                </li>
                <li>
                    屬於合成函式（由編譯器產生）且沒有任何文件，例如
                    <code>dataClass.componentN</code> 或 <code>dataClass.copy</code>。
                </li>
            </list>
        <p>預設值：<code>true</code></p>
    </def>
    <def title="offlineMode">
        <p>是否透過網路解析遠端檔案與連結。</p>
        <p>
            這包括用於產生外部文件連結的 package-list。
            例如，這可讓標準程式庫中的類別在你的文件中能夠被點擊。
        </p>
        <p>
            將此項設為 <code>true</code> 在某些情況下可顯著加快組建速度，
            但也可能會降低使用者體驗。例如，
            無法解析來自相依項（包括標準程式庫）的類別與成員連結。
        </p>
        <p>注意：你可以將擷取的檔案快取到本機，並作為本機路徑提供給 Dokka。請參閱 
           <code>&lt;a href="#external-documentation-links-configuration"&gt;externalDocumentationLinks&lt;/a&gt;</code> 區段。</p>
        <p>預設值：<code>false</code></p>
    </def>
     <def title="includes">
        <p>
            包含
            <a href="dokka-module-and-package-docs.md">子專案與套件文件</a>的 Markdown 檔案清單。Markdown 檔案必須符合
            <a href="dokka-module-and-package-docs.md#file-format">必要格式</a>。
        </p>
        <p>指定檔案的內容會被剖析並作為子專案與套件描述嵌入到文件中。</p>
        <p>
            有關外觀和使用方式的範例，請參閱 
            <a href="https://github.com/Kotlin/dokka/blob/master/examples/gradle-v2/basic-gradle-example/build.gradle.kts">Dokka Gradle 範例</a>。
        </p>
    </def>
</deflist>

### 原始碼集設定 {id="source-set-configuration"}

Dokka 允許為
[Kotlin 原始碼集](https://kotlinlang.org/docs/multiplatform-discover-project.html#source-sets)設定部分選項：

<tabs group="build-script">
<tab title="Gradle Kotlin DSL" group-key="kotlin">

```kotlin
import org.jetbrains.dokka.gradle.engine.parameters.VisibilityModifier

dokka {
    // ..
    // 一般設定區段
    // ..

    // 原始碼集設定
    dokkaSourceSets {
        // 範例：專屬於 'linux' 原始碼集的設定
        named("linux") {
            dependentSourceSets{named("native")}
            sourceRoots.from(file("linux/src"))
        }

        configureEach {
            suppress.set(false)
            displayName.set(name)
            documentedVisibilities.set(setOf(VisibilityModifier.Public)) // 或 documentedVisibilities(VisibilityModifier.Public)
            reportUndocumented.set(false)
            skipEmptyPackages.set(true)
            skipDeprecated.set(false)
            suppressGeneratedFiles.set(true)
            jdkVersion.set(8)
            languageVersion.set("1.7")
            apiVersion.set("1.7")
            sourceRoots.from(file("src"))
            classpath.from(file("libs/dependency.jar"))
            samples.from("samples/Basic.kt", "samples/Advanced.kt")
           
            sourceLink {
                // 原始碼連結區段
            }
            perPackageOption {
                // 套件選項區段
            }
            externalDocumentationLinks {
                // 外部文件連結區段
            }
        }
    }
}
```

</tab>
<tab title="Gradle Groovy DSL" group-key="groovy">

```groovy
import org.jetbrains.dokka.gradle.engine.parameters.VisibilityModifier

dokka {
    // ..
    // 一般設定區段
    // ..

    // 原始碼集設定
    dokkaSourceSets {
        // 範例：專屬於 'linux' 原始碼集的設定
        named("linux") {
            dependentSourceSets { named("native") }
            sourceRoots.from(file("linux/src"))
        }

        configureEach {
            suppress.set(false)
            displayName.set(name)
            documentedVisibilities.set([VisibilityModifier.Public] as Set) // 或 documentedVisibilities(VisibilityModifier.Public)
            reportUndocumented.set(false)
            skipEmptyPackages.set(true)
            skipDeprecated.set(false)
            suppressGeneratedFiles.set(true)
            jdkVersion.set(8)
            languageVersion.set("1.7")
            apiVersion.set("1.7")
            sourceRoots.from(file("src"))
            classpath.from(file("libs/dependency.jar"))
            samples.from("samples/Basic.kt", "samples/Advanced.kt")

            sourceLink {
                // 原始碼連結區段
            }
            perPackageOption {
                // 套件選項區段
            }
            externalDocumentationLinks {
                // 外部文件連結區段
            }
        }
    }
}
```

</tab>
</tabs>

<deflist collapsible="true">
    <def title="suppress">
        <p>在產生文件時是否應略過此原始碼集。</p>
        <p>預設值：<code>false</code></p>
    </def>
    <def title="displayName">
        <p>用於指稱此原始碼集的顯示名稱。</p>
        <p>
            此名稱會同時用於對外（例如作為文件讀者看到的原始碼集名稱）與對內（例如用於 <code>reportUndocumented</code> 的記錄訊息）。
        </p>
        <p>預設情況下，該值是根據 Kotlin Gradle 外掛程式提供的資訊推導出來的。</p>
    </def>
    <def title="documentedVisibilities">
        <p>定義 Dokka 在產生的文件中應包含哪些可見性修飾詞。</p>
        <p>
            如果你想記錄 <code>protected</code>、<code>internal</code> 和 <code>private</code> 宣告，
            或者想要排除 <code>public</code> 宣告而僅記錄內部 API 時，可以使用這些修飾詞。
        </p>
        <p>
            此外，你也可以使用 Dokka 的 
            <a href="https://github.com/Kotlin/dokka/blob/v2.3.1/dokka-runners/dokka-gradle-plugin/src/main/kotlin/engine/parameters/HasConfigurableVisibilityModifiers.kt"><code>documentedVisibilities()</code> 函式</a> 
            來新增要記錄的可見性。
        </p>
        <p>此項可針對每個個別套件進行設定。</p>
        <p>預設值：<code>VisibilityModifier.Public</code></p>
    </def>
    <def title="reportUndocumented">
        <p>
            在經過 <code>documentedVisibilities</code> 及其他篩選器篩選後，是否針對可見但未撰寫文件的宣告（即沒有 KDoc 的宣告）發出警告。
        </p>
        <p>此設定與 <code>failOnWarning</code> 搭配使用效果良好。</p>
        <p>此項可針對每個個別套件進行設定。</p>
        <p>預設值：<code>false</code></p>
    </def>
    <def title="skipEmptyPackages">
        <p>
            在套用各項篩選器後，是否略過不包含任何可見宣告的套件。
        </p>
        <p>
            例如，若 <code>skipDeprecated</code> 設為 <code>true</code> 且你的套件僅包含已棄用的宣告，則該套件將被視為空套件。
        </p>
        <p>預設值：<code>true</code></p>
    </def>
    <def title="skipDeprecated">
        <p>是否略過（不記錄）標註了 <code>@Deprecated</code> 的宣告。</p>
        <p>此項可針對每個個別套件進行設定。</p>
        <p>預設值：<code>false</code></p>
    </def>
    <def title="suppressGeneratedFiles">
        <p>是否記錄產生的檔案。</p>
        <p>
            產生的檔案預期會存在於 <code>{project}/{buildDir}/generated</code> 目錄下。
        </p>
        <p>
            如果設為 <code>true</code>，它實際上會將該目錄下的所有檔案新增到 <code>suppressedFiles</code> 選項中，以便你手動設定。
        </p>
        <p>預設值：<code>true</code></p>
    </def>
    <def title="suppressAnnotatedWith">
        <p>一組註解的完全限定名稱 (FQN)，用於隱藏標註了這些註解的宣告。</p>
        <p>
            任何標註了其中一個註解的宣告都會從產生的文件中排除。
        </p>
    </def>
    <def title="jdkVersion">
        <p>為 Java 型別產生外部文件連結時使用的 JDK 版本。</p>
        <p>
            例如，如果你在某個公開宣告簽章中使用了 <code>java.util.UUID</code>，
            且此選項設為 <code>8</code>，Dokka 會為其產生連往 
            <a href="https://docs.oracle.com/javase/8/docs/api/java/util/UUID.html">JDK 8 Javadoc</a> 的外部文件連結。
        </p>
        <p>預設值：`8`</p>
    </def>
    <def title="languageVersion">
        <p>
            用於設定分析與 <a href="https://kotlinlang.org/docs/kotlin-doc.html#sample-identifier">@sample</a>
            環境的 <a href="https://kotlinlang.org/docs/compatibility-modes.html">Kotlin 語言版本</a>。
        </p>
        <p>預設情況下，會使用 Dokka 內嵌編譯器可用的最新語言版本。</p>
    </def>
    <def title="apiVersion">
        <p>
            用於設定分析與 <a href="https://kotlinlang.org/docs/kotlin-doc.html#sample-identifier">@sample</a>
            環境的 <a href="https://kotlinlang.org/docs/compatibility-modes.html">Kotlin API 版本</a>。
        </p>
        <p>預設情況下，它是根據 <code>languageVersion</code> 推導出來的。</p>
    </def>
    <def title="sourceRoots">
        <p>
            要進行分析和記錄的原始碼根目錄。
            可接受的輸入為目錄以及個別的 <code>.kt</code> 和 <code>.java</code> 檔案。
        </p>
        <p>預設情況下，原始碼根目錄是根據 Kotlin Gradle 外掛程式提供的資訊推導出來的。</p>
    </def>
    <def title="classpath">
        <p>用於分析和互動式範例的類別路徑 (classpath)。</p>
        <p>如果來自相依項的某些型別無法自動解析或辨識，這會非常有用。</p>
        <p>此選項同時接受 <code>.jar</code> 和 <code>.klib</code> 檔案。</p>
        <p>預設情況下，類別路徑是根據 Kotlin Gradle 外掛程式提供的資訊推導出來的。</p>
    </def>
    <def title="samples">
        <p>
            包含透過 <a href="https://kotlinlang.org/docs/kotlin-doc.html#sample-identifier">@sample</a> 
            KDoc 標籤參照之範例函式的目錄或檔案清單。
        </p>
    </def>
</deflist>

### 原始碼連結設定 {id="source-link-configuration"}

設定原始碼連結以協助讀者在遠端原始碼庫中找到每個宣告的原始碼。
請使用 `dokkaSourceSets.main {}` 區塊進行此設定。

`sourceLinks {}` 設定區塊可讓你在每個簽章中新增一個指向帶有特定行號之 `remoteUrl` 的 `source` 連結。
行號可透過設定 `remoteLineSuffix` 進行自訂。

如需範例，請參閱 `kotlinx.coroutines` 中
[`count()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/count.html)
函式的文件。

`build.gradle.kts` 檔案的語法與一般的 `.kt` 檔案（例如用於自訂 Gradle 外掛程式的檔案）不同，因為 Gradle 的 Kotlin DSL 使用了型別安全存取器：

<tabs group="dokka-configuration">
<tab title="Gradle Kotlin DSL" group-key="kotlin">

```kotlin
// build.gradle.kts

dokka {
    dokkaSourceSets.main {
        sourceLink {
            localDirectory.set(file("src/main/kotlin"))
            remoteUrl("https://github.com/your-repo")
            remoteLineSuffix.set("#L")
        }
    }
}
```

</tab>
<tab title="Kotlin custom plugin" group-key="kotlin custom">

```kotlin
// CustomPlugin.kt

import org.gradle.api.Plugin
import org.gradle.api.Project
import org.jetbrains.dokka.gradle.DokkaExtension

abstract class CustomPlugin : Plugin<Project> {
    override fun apply(project: Project) {
        project.plugins.apply("org.jetbrains.dokka")
        project.extensions.configure(DokkaExtension::class.java) { dokka ->
            dokka.dokkaSourceSets.named("main") { dss ->
                dss.includes.from("README.md")
                dss.sourceLink {
                    it.localDirectory.set(project.file("src/main/kotlin"))
                    it.remoteUrl("https://example.com/src")
                    it.remoteLineSuffix.set("#L")
                }
            }
        }
    }
}
```

</tab>
<tab title="Gradle Groovy DSL" group-key="groovy">

```groovy
dokka {
    dokkaSourceSets {
        main {
            sourceLink {
                localDirectory.set(file("src/main/kotlin"))
                remoteUrl.set(new URI("https://github.com/your-repo"))
                remoteLineSuffix.set("#L")
            }
        }
    }
}
```

</tab>
</tabs>

<deflist collapsible="true">
    <def title="localDirectory">
        <p>
            本機原始碼目錄的路徑。該路徑必須相對於目前專案的根目錄。
        </p>
    </def>
    <def title="remoteUrl">
        <p>
            文件讀者可存取的原始碼託管服務 URL，例如 GitHub、GitLab、Bitbucket，或任何為原始碼檔案提供穩定 URL 的託管服務。此 URL 用於產生宣告的原始碼連結。
        </p>
    </def>
    <def title="remoteLineSuffix">
        <p>
            用於將原始碼行號附加至 URL 的後綴。這有助於讀者不僅能巡覽至該檔案，還能巡覽至該宣告所在的特定行號。
        </p>
        <p>
            行號本身會附加到指定的後綴之後。例如，
            如果此選項設為 <code>#L</code> 且行號為 10，則產生的 URL 後綴為 <code>#L10</code>。
        </p>
        <p>
            熱門服務所使用的後綴：</p>
            <list>
                <li>GitHub：<code>#L</code></li>
                <li>GitLab：<code>#L</code></li>
                <li>Bitbucket：<code>#lines-</code></li>
            </list>
        <p>預設值：<code>#L</code></p>
    </def>
</deflist>

### 套件選項 {id="package-options"}

`perPackageOption` 設定區塊允許為與 `matchingRegex` 相符的特定套件設定部分選項：

<tabs group="build-script">
<tab title="Gradle Kotlin DSL" group-key="kotlin">

```kotlin
import org.jetbrains.dokka.gradle.engine.parameters.VisibilityModifier

dokka {
    dokkaPublications.html {
        dokkaSourceSets.configureEach {
            perPackageOption {
                matchingRegex.set(".*api.*")
                suppress.set(false)
                skipDeprecated.set(false)
                reportUndocumented.set(false)
                documentedVisibilities.set(setOf(VisibilityModifier.Public)) // 或 documentedVisibilities(VisibilityModifier.Public)
            }
        }
    }
}
```

</tab>
<tab title="Gradle Groovy DSL" group-key="groovy">

```groovy
import org.jetbrains.dokka.gradle.engine.parameters.VisibilityModifier

dokka {
    dokkaPublications {
        html {
            dokkaSourceSets.configureEach {
                perPackageOption {
                    matchingRegex.set(".*api.*")
                    suppress.set(false)
                    skipDeprecated.set(false)
                    reportUndocumented.set(false)
                    documentedVisibilities.set([VisibilityModifier.Public] as Set)
                }
            }
        }
    }
}
```

</tab>
</tabs>

<deflist collapsible="true">
    <def title="matchingRegex">
        <p>用於比對套件的正規表示式。</p>
        <p>預設值：<code>.&#42;</code></p>
    </def>
    <def title="suppress">
        <p>在產生文件時是否應略過此套件。</p>
        <p>預設值：<code>false</code></p>
    </def>
    <def title="skipDeprecated">
        <p>是否略過（不記錄）標註了 <code>@Deprecated</code> 的宣告。</p>
        <p>這可以在原始碼集層級進行設定。</p>
        <p>預設值：<code>false</code></p>
    </def>
    <def title="reportUndocumented">
        <p>
            在經過 <code>documentedVisibilities</code> 及其他篩選器篩選後，是否針對可見但未撰寫文件的宣告（即沒有 KDoc 的宣告）發出警告。
        </p>
        <p>此設定與 <code>failOnWarning</code> 搭配使用效果良好。</p>
        <p>這可以在原始碼集層級進行設定。</p>
        <p>預設值：<code>false</code></p>
    </def>
    <def title="documentedVisibilities">
        <p>定義 Dokka 在產生的文件中應包含哪些可見性修飾詞。</p>
        <p>
            如果你想記錄此套件內的 <code>protected</code>、<code>internal</code> 和 <code>private</code> 宣告，
            或者想要排除 <code>public</code> 宣告而僅記錄內部 API 時，可以使用這些修飾詞。
        </p>
        <p>
            此外，你也可以使用 Dokka 的 
            <a href="https://github.com/Kotlin/dokka/blob/v2.0.0/dokka-runners/dokka-gradle-plugin/src/main/kotlin/engine/parameters/HasConfigurableVisibilityModifiers.kt#L14-L16"><code>documentedVisibilities()</code> 函式</a> 
            來新增要記錄的可見性。
        </p>
        <p>這可以在原始碼集層級進行設定。</p>
        <p>預設值：<code>VisibilityModifier.Public</code></p>
    </def>
</deflist>

### 外部文件連結設定 {id="external-documentation-links-configuration"}

`externalDocumentationLinks {}` 區塊允許建立連往相依項之外部託管文件的連結。

例如，如果你使用來自 `kotlinx.serialization` 的型別，在預設情況下它們在你的文件中是無法點擊的，就如同尚未解析一般。然而，由於 `kotlinx.serialization` 的 API 參考文件是由 Dokka 建置並[發佈在 kotlinlang.org](https://kotlinlang.org/api/kotlinx.serialization/) 上的，因此你可以為其設定外部文件連結。這可讓 Dokka 為來自該程式庫的型別產生連結，使其能成功解析並可供點擊。

預設情況下，已預先設定了 Kotlin 標準程式庫、JDK、Android SDK 以及 AndroidX 的外部文件連結。

使用 `register()` 方法註冊外部文件連結以定義每個連結。
`externalDocumentationLinks` API 使用此方法以符合 Gradle DSL 慣例：

<tabs group="build-script">
<tab title="Gradle Kotlin DSL" group-key="kotlin">

```kotlin
dokka {
    dokkaSourceSets.configureEach {
        externalDocumentationLinks.register("example-docs") {
            url("https://example.com/docs/")
            packageListUrl("https://example.com/docs/package-list")
        }
    }
}
```

</tab>
<tab title="Gradle Groovy DSL" group-key="groovy">

```groovy
dokka {
    dokkaSourceSets.configureEach {
        externalDocumentationLinks.register("example-docs") {
            url.set(new URI("https://example.com/docs/"))
            packageListUrl.set(new URI("https://example.com/docs/package-list"))
        }
    }
}
```

</tab>
</tabs>

<deflist collapsible="true">
    <def title="url">
        <p>要連結到的文件根 URL。它<b>必須</b>包含結尾斜線。</p>
        <p>
            Dokka 會盡力自動尋找指定 URL 的 <code>package-list</code>，並將宣告連結在一起。
        </p>
        <p>
            如果自動解析失敗，或者你想改用本機快取的檔案，請考慮設定 <code>packageListUrl</code> 選項。
        </p>
    </def>
    <def title="packageListUrl">
        <p>
            <code>package-list</code> 的確切位置。這是不依賴 Dokka 自動解析的替代方案。
        </p>
        <p>
            套件清單包含有關文件和專案本身的資訊，例如子專案和套件名稱。
        </p>
        <p>這也可以是本機快取的檔案，以避免網路呼叫。</p>
    </def>
</deflist>

### 完整設定 {id="complete-configuration"}

以下你可以看到同時套用所有可能設定選項的範例：

<tabs group="build-script">
<tab title="Gradle Kotlin DSL" group-key="kotlin">

```kotlin
import org.jetbrains.dokka.gradle.engine.parameters.VisibilityModifier

plugins {
    id("org.jetbrains.dokka") version "%dokkaVersion%"
}

dokka {
    dokkaPublications.html {
        moduleName.set(project.name)
        moduleVersion.set(project.version.toString())
        outputDirectory.set(layout.buildDirectory.dir("dokka/html"))
        failOnWarning.set(false)
        suppressInheritedMembers.set(false)
        suppressObviousFunctions.set(true)
        offlineMode.set(false)
        includes.from("packages.md", "extra.md")
   }

    dokkaSourceSets {
        // 範例：專屬於 'linux' 原始碼集的設定
        named("linux") {
            dependentSourceSets{named("native")}
            sourceRoots.from(file("linux/src"))
        }

        configureEach {
            suppress.set(false)
            displayName.set(name)
            documentedVisibilities.set(setOf(VisibilityModifier.Public)) // 或 documentedVisibilities(VisibilityModifier.Public)
            reportUndocumented.set(false)
            skipEmptyPackages.set(true)
            skipDeprecated.set(false)
            suppressGeneratedFiles.set(true)
            jdkVersion.set(8)
            languageVersion.set("1.7")
            apiVersion.set("1.7")
            sourceRoots.from(file("src"))
            classpath.from(file("libs/dependency.jar"))
            samples.from("samples/Basic.kt", "samples/Advanced.kt")

            sourceLink {
                localDirectory.set(file("src/main/kotlin"))
                remoteUrl("https://example.com/src")
                remoteLineSuffix.set("#L")
            }

            externalDocumentationLinks {
                url = URL("https://example.com/docs/")
                packageListUrl = File("/path/to/package-list").toURI().toURL()
            }

            perPackageOption {
                matchingRegex.set(".*api.*")
                suppress.set(false)
                skipDeprecated.set(false)
                reportUndocumented.set(false)
                documentedVisibilities.set(
                    setOf(
                        VisibilityModifier.Public,
                        VisibilityModifier.Private,
                        VisibilityModifier.Protected,
                        VisibilityModifier.Internal,
                        VisibilityModifier.Package
                    )
                )
            }
        }
    }
}
```

</tab>
<tab title="Gradle Groovy DSL" group-key="groovy">

```groovy
import org.jetbrains.dokka.gradle.engine.parameters.VisibilityModifier

plugins {
    id 'org.jetbrains.dokka' version '%dokkaVersion%'
}

dokka {
    dokkaPublications {
        html {
            moduleName.set(project.name)
            moduleVersion.set(project.version.toString())
            outputDirectory.set(layout.buildDirectory.dir("dokka/html"))
            failOnWarning.set(false)
            suppressInheritedMembers.set(false)
            suppressObviousFunctions.set(true)
            offlineMode.set(false)
            includes.from("packages.md", "extra.md")
        }
    }

    dokkaSourceSets {
        // 範例：專屬於 'linux' 原始碼集的設定
        named("linux") {
            dependentSourceSets { named("native") }
            sourceRoots.from(file("linux/src"))
        }

        configureEach {
            suppress.set(false)
            displayName.set(name)
            documentedVisibilities.set([VisibilityModifier.Public] as Set)
            reportUndocumented.set(false)
            skipEmptyPackages.set(true)
            skipDeprecated.set(false)
            suppressGeneratedFiles.set(true)
            jdkVersion.set(8)
            languageVersion.set("1.7")
            apiVersion.set("1.7")
            sourceRoots.from(file("src"))
            classpath.from(file("libs/dependency.jar"))
            samples.from("samples/Basic.kt", "samples/Advanced.kt")

            sourceLink {
                localDirectory.set(file("src/main/kotlin"))
                remoteUrl.set(new URI("https://example.com/src"))
                remoteLineSuffix.set("#L")
            }

            externalDocumentationLinks {
                url.set(new URI("https://example.com/docs/"))
                packageListUrl.set(new File("/path/to/package-list").toURI().toURL())
            }

            perPackageOption {
                matchingRegex.set(".*api.*")
                suppress.set(false)
                skipDeprecated.set(false)
                reportUndocumented.set(false)
                documentedVisibilities.set([
                        VisibilityModifier.Public,
                        VisibilityModifier.Private,
                        VisibilityModifier.Protected,
                        VisibilityModifier.Internal,
                        VisibilityModifier.Package
                ] as Set)
            }
        }
    }
}
```

</tab>
</tabs>