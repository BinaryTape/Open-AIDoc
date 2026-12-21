[//]: # (title: Maven)

Mavenベースのプロジェクトでドキュメントを生成するには、Dokka用のMavenプラグインを使用できます。

> [Dokka用のGradleプラグイン](dokka-gradle.md)と比較して、Mavenプラグインには基本的な機能しかなく、
> マルチモジュールビルドのサポートは提供されていません。
> 
{style="note"}

Dokkaを試してみて、Mavenプロジェクト向けにどのように設定できるかを確認するには、
[Mavenサンプル](https://github.com/Kotlin/dokka/tree/%dokkaVersion%/examples/maven)プロジェクトを参照してください。

## Dokkaの適用 {id="apply-dokka"}

Dokkaを適用するには、POMファイルの`plugins`セクションに`dokka-maven-plugin`を追加する必要があります。

```xml
<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.dokka</groupId>
            <artifactId>dokka-maven-plugin</artifactId>
            <version>%dokkaVersion%</version>
            <executions>
                <execution>
                    <phase>pre-site</phase>
                    <goals>
                        <goal>dokka</goal>
                    </goals>
                </execution>
            </executions>
        </plugin>
    </plugins>
</build>
```

## ドキュメントの生成 {id="generate-documentation"}

Mavenプラグインでは以下のゴールが提供されています。

| **ゴール**    | **説明**                                                                               |
|---------------|----------------------------------------------------------------------------------------|
| `dokka:dokka` | Dokkaプラグインが適用されたドキュメントを生成します。デフォルトは[HTML](dokka-html.md)形式です。 |

### 実験的（Experimental） {id="experimental"}

| **ゴール**         | **説明**                                                                                     |
|--------------------|----------------------------------------------------------------------------------------------|
| `dokka:javadoc`    | [Javadoc](dokka-javadoc.md)形式でドキュメントを生成します。                                    |
| `dokka:javadocJar` | [Javadoc](dokka-javadoc.md)形式のドキュメントを含む`javadoc.jar`ファイルを生成します。 |

### その他の出力形式 {id="other-output-formats"}

デフォルトでは、DokkaのMavenプラグインは[HTML](dokka-html.md)出力形式でドキュメントをビルドします。

その他のすべての出力形式は、[Dokkaプラグイン](dokka-plugins.md)として実装されています。希望する形式でドキュメントを生成するには、そのプラグインを設定に追加する必要があります。

例えば、実験的な[GFM](https://github.com/Kotlin/dokka/tree/master/dokka-subprojects/plugin-gfm#readme)形式を使用するには、`gfm-plugin`アーティファクトを追加する必要があります。

```xml
<plugin>
    <groupId>org.jetbrains.dokka</groupId>
    <artifactId>dokka-maven-plugin</artifactId>
    ...
    <configuration>
        <dokkaPlugins>
            <plugin>
                <groupId>org.jetbrains.dokka</groupId>
                <artifactId>gfm-plugin</artifactId>
                <version>%dokkaVersion%</version>
            </plugin>
        </dokkaPlugins>
    </configuration>
</plugin>
```

この設定により、`dokka:dokka`ゴールを実行するとGFM形式のドキュメントが生成されます。

Dokkaプラグインの詳細については、[Dokkaプラグイン](dokka-plugins.md)を参照してください。

## javadoc.jarのビルド {id="build-javadoc-jar"}

ライブラリをリポジトリに公開したい場合、ライブラリのAPIリファレンスドキュメントを含む`javadoc.jar`ファイルを提供する必要がある場合があります。

例えば、[Maven Central](https://central.sonatype.org/)に公開する場合、プロジェクトと一緒に`javadoc.jar`を提供することが[必須](https://central.sonatype.org/publish/requirements/)です。ただし、すべてのリポジトリにそのルールがあるわけではありません。

[Dokka用Gradleプラグイン](dokka-gradle.md#build-javadoc-jar)とは異なり、Mavenプラグインにはそのまま使える`dokka:javadocJar`ゴールが付属しています。デフォルトでは、`target`フォルダーに[Javadoc](dokka-javadoc.md)出力形式でドキュメントが生成されます。

組み込みのゴールで不十分な場合や出力をカスタマイズしたい場合（例えば、Javadocの代わりに[HTML](dokka-html.md)形式でドキュメントを生成したい場合など）は、Maven JARプラグインを以下の設定で追加することで同様の動作を実現できます。

```xml
<plugin>
    <groupId>org.apache.maven.plugins</groupId>
    <artifactId>maven-jar-plugin</artifactId>
    <version>3.3.0</version>
    <executions>
        <execution>
            <goals>
                <goal>test-jar</goal>
            </goals>
        </execution>
        <execution>
            <id>dokka-jar</id>
            <phase>package</phase>
            <goals>
                <goal>jar</goal>
            </goals>
            <configuration>
                <classifier>dokka</classifier>
                <classesDirectory>${project.build.directory}/dokka</classesDirectory>
                <skipIfEmpty>true</skipIfEmpty>
            </configuration>
        </execution>
    </executions>
</plugin>
```

ドキュメントとそれに対応する`.jar`アーカイブは、`dokka:dokka`と`jar:jar@dokka-jar`ゴールを実行することで生成されます。

```Bash
mvn dokka:dokka jar:jar@dokka-jar
```

> ライブラリをMaven Centralに公開する場合、[javadoc.io](https://javadoc.io/)などのサービスを利用すると、設定不要かつ無料でライブラリのAPIドキュメントをホストできます。このサービスは`javadoc.jar`から直接ドキュメントページを取得します。[こちらの例](https://javadoc.io/doc/com.trib3/server/latest/index.html)のように、HTML形式とも相性良く機能します。
>
{style="tip"}

## 設定例 {id="configuration-example"}

Mavenのプラグイン設定ブロック（`<configuration>`）を使用してDokkaを設定できます。

以下は、ドキュメントの出力場所のみを変更する基本的な設定例です。

```xml
<plugin>
    <groupId>org.jetbrains.dokka</groupId>
    <artifactId>dokka-maven-plugin</artifactId>
    ...
    <configuration>
        <outputDir>${project.basedir}/target/documentation/dokka</outputDir>
    </configuration>
</plugin>
```

## 設定オプション {id="configuration-options"}

Dokkaには、作成者と読者の体験をカスタマイズするための多くの設定オプションがあります。

以下に、各設定セクションの例と詳細な説明を示します。ページ下部には、[すべての設定オプションを適用した例](#complete-configuration)も掲載されています。

### 一般設定 {id="general-configuration"}

```xml
<plugin>
    <groupId>org.jetbrains.dokka</groupId>
    <artifactId>dokka-maven-plugin</artifactId>
    <!--  ...  -->
    <configuration>
        <skip>false</skip>
        <moduleName>${project.artifactId}</moduleName>
        <outputDir>${project.basedir}/target/documentation</outputDir>
        <failOnWarning>false</failOnWarning>
        <suppressObviousFunctions>true</suppressObviousFunctions>
        <suppressInheritedMembers>false</suppressInheritedMembers>
        <offlineMode>false</offlineMode>
        <sourceDirectories>
            <dir>${project.basedir}/src</dir>
        </sourceDirectories>
        <documentedVisibilities>
            <visibility>PUBLIC</visibility>
            <visibility>PROTECTED</visibility>
        </documentedVisibilities>
        <reportUndocumented>false</reportUndocumented>
        <skipDeprecated>false</skipDeprecated>
        <skipEmptyPackages>true</skipEmptyPackages>
        <suppressedFiles>
            <file>/path/to/dir</file>
            <file>/path/to/file</file>
        </suppressedFiles>
        <suppressAnnotatedWith>
            <annotation>com.example.SuppressMe</annotation>
        </suppressAnnotatedWith>
        <jdkVersion>8</jdkVersion>
        <languageVersion>1.7</languageVersion>
        <apiVersion>1.7</apiVersion>
        <noStdlibLink>false</noStdlibLink>
        <noJdkLink>false</noJdkLink>
        <includes>
            <include>packages.md</include>
            <include>extra.md</include>
        </includes>
        <classpath>${project.compileClasspathElements}</classpath>
        <samples>
            <dir>${project.basedir}/samples</dir>
        </samples>
        <sourceLinks>
            <!-- 個別セクション参照 -->
        </sourceLinks>
        <externalDocumentationLinks>
            <!-- 個別セクション参照 -->
        </externalDocumentationLinks>
        <perPackageOptions>
            <!-- 個別セクション参照 -->
        </perPackageOptions>
    </configuration>
</plugin>
```

<deflist collapsible="true">
    <def title="skip">
        <p>ドキュメント生成をスキップするかどうかを指定します。</p>
        <p>デフォルト: <code>false</code></p>
    </def>
    <def title="moduleName">
        <p>プロジェクト/モジュールを参照するために使用される表示名です。目次、ナビゲーション、ログなどに使用されます。</p>
        <p>デフォルト: <code>{project.artifactId}</code></p>
    </def>
    <def title="outputDir">
        <p>形式に関係なく、ドキュメントが生成されるディレクトリを指定します。</p>
        <p>デフォルト: <code>{project.basedir}/target/dokka</code></p>
    </def>
    <def title="failOnWarning">
        <p>
            Dokkaが警告またはエラーを出力した場合に、ドキュメント生成を失敗させるかどうかを指定します。処理はすべてのエラーと警告が出力されるまで待機してから終了します。
        </p>
        <p>この設定は<code>reportUndocumented</code>と組み合わせると効果的です。</p>
        <p>デフォルト: <code>false</code></p>
    </def>
    <def title="suppressObviousFunctions">
        <p>自明な（obvious）関数を抑制（非表示に）するかどうかを指定します。</p>
        <p>
            以下のいずれかに該当する場合、関数は自明であるとみなされます。</p>
            <list>
                <li>
                    <code>kotlin.Any</code>、<code>Kotlin.Enum</code>、<code>java.lang.Object</code>、または<code>java.lang.Enum</code>から継承されており、<code>equals</code>、<code>hashCode</code>、<code>toString</code>などの関数である場合。
                </li>
                <li>
                    コンパイラによって生成された合成（synthetic）関数であり、ドキュメントが存在しない場合（例: <code>dataClass.componentN</code>や<code>dataClass.copy</code>）。
                </li>
            </list>
        <p>デフォルト: <code>true</code></p>
    </def>
    <def title="suppressInheritedMembers">
        <p>指定されたクラス内で明示的にオーバーライドされていない継承メンバーを抑制するかどうかを指定します。</p>
        <p>
            注意: これにより<code>equals</code>/<code>hashCode</code>/<code>toString</code>などの関数は抑制できますが、<code>dataClass.componentN</code>や<code>dataClass.copy</code>などの合成関数は抑制できません。それらには<code>suppressObviousFunctions</code>を使用してください。
        </p>
        <p>デフォルト: <code>false</code></p>
    </def>
    <def title="offlineMode">
        <p>ネットワーク経由でリモートファイル/リンクを解決するかどうかを指定します。</p>
        <p>
            これには、外部ドキュメントリンクの生成に使用されるpackage-listが含まれます（例えば、標準ライブラリのクラスをクリック可能にするためなど）。
        </p>
        <p>
            これを<code>true</code>に設定すると特定の場合にビルド時間を大幅に短縮できますが、ドキュメントの品質やユーザー体験が低下する可能性もあります（例えば、標準ライブラリを含む依存関係のクラス/メンバーリンクが解決されなくなります）。
        </p>
        <p>
            注意: 取得したファイルをローカルにキャッシュし、ローカルパスとしてDokkaに指定することができます。<code>externalDocumentationLinks</code>セクションを参照してください。
        </p>
        <p>デフォルト: <code>false</code></p>
    </def>
    <def title="sourceDirectories">
        <p>
            解析およびドキュメント化の対象となるソースコードルートです。
            ディレクトリおよび個別の<code>.kt</code> / <code>.java</code>ファイルを受け付けます。
        </p>
        <p>デフォルト: <code>{project.compileSourceRoots}</code></p>
    </def>
    <def title="documentedVisibilities">
        <p>ドキュメント化する可視性修飾子のセットです。</p>
        <p>
            <code>protected</code>/<code>internal</code>/<code>private</code>宣言をドキュメント化したい場合や、<code>public</code>宣言を除外して内部APIのみをドキュメント化したい場合に使用できます。
        </p>
        <p>パッケージ単位で設定することも可能です。</p>
        <p>デフォルト: <code>PUBLIC</code></p>
    </def>
    <def title="reportUndocumented">
        <p>
            可視性があるにもかかわらずドキュメントがない宣言（<code>documentedVisibilities</code>などのフィルタを通過した後にKDocが存在しない宣言）について警告を出力するかどうかを指定します。
        </p>
        <p>この設定は<code>failOnWarning</code>と組み合わせると効果的です。</p>
        <p>パッケージレベルでオーバーライドできます。</p>
        <p>デフォルト: <code>false</code></p>
    </def>
    <def title="skipDeprecated">
        <p><code>@Deprecated</code>でアノテーションされた宣言をドキュメント化するかどうかを指定します。</p>
        <p>パッケージレベルでオーバーライドできます。</p>
        <p>デフォルト: <code>false</code></p>
    </def>
    <def title="skipEmptyPackages">
        <p>
            各種フィルタを適用した後に、可視性のある宣言が含まれていないパッケージをスキップするかどうかを指定します。
        </p>
        <p>
            例えば、<code>skipDeprecated</code>が<code>true</code>に設定されていて、パッケージに非推奨の宣言しか含まれていない場合、そのパッケージは空とみなされます。
        </p>
        <p>デフォルト: <code>true</code></p>
    </def>
    <def title="suppressedFiles">
        <p>
            抑制するディレクトリまたは個別ファイルを指定します。これらに含まれる宣言はドキュメント化されません。
        </p>
    </def>
    <def title="suppressAnnotatedWith">
        <p>宣言を抑制するためのアノテーションの完全修飾名（FQN）のリストです。</p>
        <p>
            これらのアノテーションのいずれかが付与された宣言は、生成されるドキュメントから除外されます。
        </p>
    </def>
    <def title="jdkVersion">
        <p>Java型の外部ドキュメントリンクを生成する際に使用するJDKバージョンです。</p>
        <p>
            例えば、公開宣言のシグネチャで<code>java.util.UUID</code>を使用していて、このオプションが<code>8</code>に設定されている場合、Dokkaはそれに対して<a href="https://docs.oracle.com/javase/8/docs/api/java/util/UUID.html">JDK 8のJavadoc</a>への外部ドキュメントリンクを生成します。
        </p>
        <p>デフォルト: JDK 8</p>
    </def>
    <def title="languageVersion">
        <p>
            解析および<a href="https://kotlinlang.org/docs/kotlin-doc.html#sample-identifier">@sample</a>環境のセットアップに使用される<a href="https://kotlinlang.org/docs/compatibility-modes.html">Kotlin言語バージョン</a>です。
        </p>
        <p>デフォルトでは、Dokkaの組み込みコンパイラで利用可能な最新の言語バージョンが使用されます。</p>
    </def>
    <def title="apiVersion">
        <p>
            解析および<a href="https://kotlinlang.org/docs/kotlin-doc.html#sample-identifier">@sample</a>環境のセットアップに使用される<a href="https://kotlinlang.org/docs/compatibility-modes.html">Kotlin APIバージョン</a>です。
        </p>
        <p>デフォルトでは、<code>languageVersion</code>から推定されます。</p>
    </def>
    <def title="noStdlibLink">
        <p>
            Kotlin標準ライブラリのAPIリファレンスドキュメントへの外部ドキュメントリンクを生成するかどうかを指定します。
        </p>
        <p>注意: <code>noStdLibLink</code>が<code>false</code>に設定されている場合にリンクが生成<b>されます</b>。</p>
        <p>デフォルト: <code>false</code></p>
    </def>
    <def title="noJdkLink">
    <anchor name="includes"/>
        <p>JDKのJavadocへの外部ドキュメントリンクを生成するかどうかを指定します。</p>
        <p>JDK Javadocのバージョンは<code>jdkVersion</code>オプションによって決定されます。</p>
        <p>注意: <code>noJdkLink</code>が<code>false</code>に設定されている場合にリンクが生成<b>されます</b>。</p>
        <p>デフォルト: <code>false</code></p>
    </def>
    <def title="includes">
        <p>
            <a href="dokka-module-and-package-docs.md">モジュールおよびパッケージのドキュメント</a>を含むMarkdownファイルのリストです。
        </p>
        <p>指定されたファイルの内容が解析され、モジュールおよびパッケージの説明としてドキュメントに埋め込まれます。</p>
    </def>
    <def title="classpath">
        <p>解析およびインタラクティブなサンプルのためのクラスパスです。</p>
        <p>
            依存関係に由来する一部の型が自動的に解決/検出されない場合に便利です。このオプションは<code>.jar</code>ファイルと<code>.klib</code>ファイルの両方を受け付けます。
        </p>
        <p>デフォルト: <code>{project.compileClasspathElements}</code></p>
    </def>
    <def title="samples">
        <p>
            <a href="https://kotlinlang.org/docs/kotlin-doc.html#sample-identifier">@sample KDocタグ</a>を介して参照されるサンプル関数を含むディレクトリまたはファイルのリストです。
        </p>
    </def>
</deflist>

### ソースリンクの設定 {id="source-link-configuration"}

`sourceLinks`設定ブロックを使用すると、特定の行番号付きの`url`につながる`source`リンクを各シグネチャに追加できます（行番号は`lineSuffix`を設定することで構成可能です）。

これにより、読者が各宣言のソースコードを見つけやすくなります。

例については、`kotlinx.coroutines`の[`count()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/count.html)関数のドキュメントを参照してください。

```xml
<plugin>
    <groupId>org.jetbrains.dokka</groupId>
    <artifactId>dokka-maven-plugin</artifactId>
    <!--  ...  -->
    <configuration>
        <sourceLinks>
            <link>
                <path>src</path>
                <url>https://github.com/kotlin/dokka/tree/master/src</url>
                <lineSuffix>#L</lineSuffix>
            </link>
        </sourceLinks>
    </configuration>
</plugin>
```

<deflist collapsible="true">
    <def title="path">
        <p>
            ローカルのソースディレクトリへのパスです。パスは現在のモジュールのルートからの相対パスでなければなりません。
        </p>
        <p>
            注意: Unixベースのパスのみが許可されており、Windows形式のパスはエラーになります。
        </p>
    </def>
    <def title="url">
        <p>
            GitHub、GitLab、Bitbucketなど、ドキュメントの読者がアクセスできるソースコードホスティングサービスのURLです。このURLは宣言のソースコードリンクを生成するために使用されます。
        </p>
    </def>
    <def title="lineSuffix">
        <p>
            URLにソースコードの行番号を追加するために使用されるサフィックスです。読者がファイルだけでなく、宣言の特定の行番号へ移動するのに役立ちます。
        </p>
        <p>
            番号自体は指定されたサフィックスの後ろに追加されます。例えば、このオプションが<code>#L</code>に設定されていて行番号が10の場合、結果のURLサフィックスは<code>#L10</code>になります。
        </p>
        <p>
            主要サービスで使用されるサフィックス:</p>
            <list>
            <li>GitHub: <code>#L</code></li>
            <li>GitLab: <code>#L</code></li>
            <li>Bitbucket: <code>#lines-</code></li>
            </list>
    </def>
</deflist>

### 外部ドキュメントリンクの設定 {id="external-documentation-links-configuration"}

`externalDocumentationLinks`ブロックを使用すると、依存関係の外部ホストされているドキュメントへのリンクを作成できます。

例えば、`kotlinx.serialization`の型を使用している場合、デフォルトではドキュメント内で未解決のようにクリックできない状態になります。しかし、`kotlinx.serialization`のAPIリファレンスドキュメントはDokkaによってビルドされ、[kotlinlang.orgで公開](https://kotlinlang.org/api/kotlinx.serialization/)されているため、それに対する外部ドキュメントリンクを設定できます。これにより、Dokkaはそのライブラリの型に対するリンクを生成し、正常に解決してクリック可能にすることができます。

デフォルトでは、Kotlin標準ライブラリとJDK用の外部ドキュメントリンクが設定されています。

```xml
<plugin>
    <groupId>org.jetbrains.dokka</groupId>
    <artifactId>dokka-maven-plugin</artifactId>
    <!--  ...  -->
    <configuration>
        <externalDocumentationLinks>
            <link>
                <url>https://kotlinlang.org/api/kotlinx.serialization/</url>
                <packageListUrl>file:/${project.basedir}/serialization.package.list</packageListUrl>
            </link>
        </externalDocumentationLinks>
    </configuration>
</plugin>
```

<deflist collapsible="true">
    <def title="url">
        <p>リンク先となるドキュメントのルートURLです。末尾にスラッシュ（<code>/</code>）を含める<b>必要があります</b>。</p>
        <p>
            Dokkaは指定されたURLの<code>package-list</code>を自動的に見つけ、宣言同士をリンクできるように最善を尽くします。
        </p>
        <p>
            自動解決が失敗した場合や、代わりにローカルにキャッシュされたファイルを使用したい場合は、<code>packageListUrl</code>オプションの設定を検討してください。
        </p>
    </def>
    <def title="packageListUrl">
        <p>
            <code>package-list</code>の正確な場所です。これは、Dokkaによる自動解決に頼る代わりの手段です。
        </p>
        <p>
            パッケージリストには、モジュール名やパッケージ名など、ドキュメントやプロジェクト自体に関する情報が含まれています。
        </p>
        <p>ネットワーク通信を避けるために、ローカルにキャッシュされたファイルを指定することもできます。</p>
    </def>
</deflist>

### パッケージオプション {id="package-options"}

`perPackageOptions`設定ブロックを使用すると、`matchingRegex`に一致する特定のパッケージに対して個別のオプションを設定できます。

```xml
<plugin>
    <groupId>org.jetbrains.dokka</groupId>
    <artifactId>dokka-maven-plugin</artifactId>
    <!--  ...  -->
    <configuration>
        <perPackageOptions>
            <packageOptions>
                <matchingRegex>.*api.*</matchingRegex>
                <suppress>false</suppress>
                <reportUndocumented>false</reportUndocumented>
                <skipDeprecated>false</skipDeprecated>
                <documentedVisibilities>
                    <visibility>PUBLIC</visibility>
                    <visibility>PRIVATE</visibility>
                    <visibility>PROTECTED</visibility>
                    <visibility>INTERNAL</visibility>
                    <visibility>PACKAGE</visibility>
                </documentedVisibilities>
            </packageOptions>
        </perPackageOptions>
    </configuration>
</plugin>
```

<deflist collapsible="true">
    <def title="matchingRegex">
        <p>パッケージの一致判定に使用される正規表現です。</p>
        <p>デフォルト: <code>.&#42;</code></p>
 </def>
    <def title="suppress">
        <p>ドキュメント生成時にこのパッケージをスキップするかどうかを指定します。</p>
        <p>デフォルト: <code>false</code></p>
    </def>
    <def title="documentedVisibilities">
        <p>ドキュメント化する可視性修飾子のセットです。</p>
        <p>
            このパッケージ内の<code>protected</code>/<code>internal</code>/<code>private</code>宣言をドキュメント化したい場合や、<code>public</code>宣言を除外して内部APIのみをドキュメント化したい場合に使用できます。
        </p>
        <p>デフォルト: <code>PUBLIC</code></p>
    </def>
    <def title="skipDeprecated">
        <p><code>@Deprecated</code>でアノテーションされた宣言をドキュメント化するかどうかを指定します。</p>
        <p>プロジェクト/モジュールレベルで設定できます。</p>
        <p>デフォルト: <code>false</code></p>
    </def>
    <def title="reportUndocumented">
        <p>
            可視性があるにもかかわらずドキュメントがない宣言（<code>documentedVisibilities</code>などのフィルタを通過した後にKDocが存在しない宣言）について警告を出力するかどうかを指定します。</p>
        <p>この設定は<code>failOnWarning</code>と組み合わせると効果的です。</p>
        <p>デフォルト: <code>false</code></p>
    </def>
</deflist>

### 完全な設定例 {id="complete-configuration"}

以下は、利用可能なすべての設定オプションを同時に適用した例です。

```xml
<plugin>
    <groupId>org.jetbrains.dokka</groupId>
    <artifactId>dokka-maven-plugin</artifactId>
    <!--  ...  -->
    <configuration>
        <skip>false</skip>
        <moduleName>${project.artifactId}</moduleName>
        <outputDir>${project.basedir}/target/documentation</outputDir>
        <failOnWarning>false</failOnWarning>
        <suppressObviousFunctions>true</suppressObviousFunctions>
        <suppressInheritedMembers>false</suppressInheritedMembers>
        <offlineMode>false</offlineMode>
        <sourceDirectories>
            <dir>${project.basedir}/src</dir>
        </sourceDirectories>
        <documentedVisibilities>
            <visibility>PUBLIC</visibility>
            <visibility>PRIVATE</visibility>
            <visibility>PROTECTED</visibility>
            <visibility>INTERNAL</visibility>
            <visibility>PACKAGE</visibility>
        </documentedVisibilities>
        <reportUndocumented>false</reportUndocumented>
        <skipDeprecated>false</skipDeprecated>
        <skipEmptyPackages>true</skipEmptyPackages>
        <suppressedFiles>
            <file>/path/to/dir</file>
            <file>/path/to/file</file>
        </suppressedFiles>
        <jdkVersion>8</jdkVersion>
        <languageVersion>1.7</languageVersion>
        <apiVersion>1.7</apiVersion>
        <noStdlibLink>false</noStdlibLink>
        <noJdkLink>false</noJdkLink>
        <includes>
            <include>packages.md</include>
            <include>extra.md</include>
        </includes>
        <classpath>${project.compileClasspathElements}</classpath>
        <samples>
            <dir>${project.basedir}/samples</dir>
        </samples>
        <sourceLinks>
            <link>
                <path>src</path>
                <url>https://github.com/kotlin/dokka/tree/master/src</url>
                <lineSuffix>#L</lineSuffix>
            </link>
        </sourceLinks>
        <externalDocumentationLinks>
            <link>
                <url>https://kotlinlang.org/api/core/kotlin-stdlib/</url>
                <packageListUrl>file:/${project.basedir}/stdlib.package.list</packageListUrl>
            </link>
        </externalDocumentationLinks>
        <perPackageOptions>
            <packageOptions>
                <matchingRegex>.*api.*</matchingRegex>
                <suppress>false</suppress>
                <reportUndocumented>false</reportUndocumented>
                <skipDeprecated>false</skipDeprecated>
                <documentedVisibilities>
                    <visibility>PUBLIC</visibility>
                    <visibility>PRIVATE</visibility>
                    <visibility>PROTECTED</visibility>
                    <visibility>INTERNAL</visibility>
                    <visibility>PACKAGE</visibility>
                </documentedVisibilities>
            </packageOptions>
        </perPackageOptions>
    </configuration>
</plugin>
```