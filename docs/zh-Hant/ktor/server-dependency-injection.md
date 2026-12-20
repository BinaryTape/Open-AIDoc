[//]: # (title: 相依注入)

<show-structure for="chapter" depth="2"/>
<primary-label ref="server-plugin"/>
<var name="artifact_name" value="ktor-server-di" />
<var name="ktor_version_catalog_name" value="ktorLibs.server.di"/>

<tldr>
<p>
<b>必要的相依性</b>：<code>io.ktor:ktor-server-di</code>
</p>
<var name="example_name" value="server-di"/>

<p>
    <b>程式碼範例</b>：
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

</tldr>

[相依注入 (Dependency injection, DI)](https://en.wikipedia.org/wiki/Dependency_injection) 是一種設計模式，可協助你為組件提供所需的相依性。模組不再直接建立具體實作，而是依賴抽象，並由 DI 容器負責在執行階段建構並提供適當的執行個體。這種分離降低了耦合度、提高了可測試性，並讓你在無須修改現有程式碼的情況下更輕鬆地替換或重新設定實作。

Ktor 提供了內建的 DI 外掛程式，讓你可以一次註冊服務與設定物件，並在整個應用程式中存取它們。你可以採用一致且型別安全的方式，[將這些相依性注入至模組](server-di-dependency-resolution.md#inject-into-modules)、外掛程式、路由以及其他 Ktor 組件中。此外掛程式與 Ktor 應用程式生命週期深度整合，並支援作用域設定、結構化設定以及[自動資源管理](server-di-resource-lifecycle-management.md)，使組織與維護應用程式層級的服務變得更加輕鬆。

## 新增相依性 {id="add-dependencies"}

若要使用 DI，請在建置指令碼中加入 `%artifact_name%` 構件：

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上述程式碼片段使用 <a href="server-dependencies.topic#using-version-catalog">
            Ktor version catalog</a> 來指定 Ktor 相依性。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上述程式碼片段使用 <a href="server-dependencies.topic#using-version-catalog">
            Ktor version catalog</a> 來指定 Ktor 相依性。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

## 相依注入在 Ktor 中的運作方式 {id="how-dependency-injection-works-in-ktor"}

在 Ktor 中，相依注入是一個單一且整合的流程，包含兩個密切相關的步驟：

* [註冊相依性](server-di-dependency-registration.md) — 宣告執行個體的建立方式。
* [解析相依性](server-di-dependency-resolution.md) — 在執行階段存取並注入這些執行個體。

這兩個步驟都由同一個 DI 容器處理。

若要在應用程式中開始使用相依注入，請從[註冊相依性](server-di-dependency-registration.md)開始。宣告相依性後，接著進行[解析相依性](server-di-dependency-resolution.md)。

## 支援的功能 {id="supported-features"}

DI 外掛程式支援多種功能，旨在滿足常見的應用程式需求：

* [型別安全的相依性解析](server-di-dependency-resolution.md)。
* [可選與可 null 的相依性](server-di-dependency-resolution.md#optional-dependencies)。
* [共變泛型解析](server-di-dependency-resolution.md#covariant-generics)。
* [非同步相依性解析](server-di-dependency-resolution.md#async-dependency-resolution)。
* [自動與自訂資源生命週期管理](server-di-resource-lifecycle-management.md)。

## 設定與生命週期行為 {id="configuration-and-lifecycle-behavior"}

DI 容器的行為可以透過設定選項進行自訂。這些選項控制了相依性索引鍵的配對方式、衝突的處理方式，以及在進階情境下解析的運作方式。

有關設定的詳細資訊，請參閱[設定 DI 外掛程式](server-di-configuration.md)。

有關資源清理與關閉行為，請參閱[資源生命週期管理](server-di-resource-lifecycle-management.md)。

## 使用相依注入進行測試 {id="testing-with-dependency-injection"}

DI 外掛程式與 Ktor 的測試公用工具整合，並支援在測試環境中覆寫相依性、載入設定以及控制衝突行為。

如需更多資訊與範例，請參閱[使用相依注入進行測試](server-di-testing.md)。