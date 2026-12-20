# Gradle

より高度なカスタマイズを行うために、Gradle DSLを使用して明示的にデータベースを宣言できます。

## SQLDelightの設定 {id="sqldelight-configuration"}

### `databases` {id="databases"}

データベースのコンテナです。指定された名前で各データベースを作成するようにSQLDelightを設定します。

=== "Kotlin"
    ```kotlin
    sqldelight {
      databases {
        create("MyDatabase") {
          // Database configuration here.
        }
      }
    }
    ```
=== "Groovy"
    ```groovy
    sqldelight {
      databases {
        MyDatabase {
          // Database configuration here.
        }
      }
    }
    ```

----

### `linkSqlite` {id="linksqlite"}

型: `Property<Boolean>`

Kotlin/Nativeターゲット用です。sqliteを自動的にリンクするかどうかを設定します。
プロジェクトがダイナミックフレームワーク（最近のバージョンのKMPではデフォルト）にコンパイルされる際に、sqliteをリンクするために必要なメタデータを追加します。

なお、スタティックフレームワークの場合、このフラグは効果がありません。
プロジェクトをインポートするXcodeのビルド側で、リンカーフラグに `-lsqlite3` を追加する必要があります。
または、cocoapodsプラグインを介して[sqlite3](https://cocoapods.org/pods/sqlite3) podに[プロジェクト依存関係を追加](https://kotlinlang.org/docs/native-cocoapods-libraries.html)します。
他に機能する可能性のある方法として、cocoapodsの[`spec.libraries` 設定](https://guides.cocoapods.org/syntax/podspec.html#libraries)に `sqlite3` を追加することもできます（例：Gradle Kotlin DSLの場合 `extraSpecAttributes["libraries"] = "'c++', 'sqlite3'"`）。

デフォルトは `true` です。

=== "Kotlin"
    ```kotlin
    linkSqlite.set(true)
    ```
=== "Groovy"
    ```groovy
    linkSqlite = true
    ```

## データベース設定 {id="database-configuration"}

### `packageName` {id="packagename"}

型: `Property<String>`

データベースクラスに使用されるパッケージ名です。

=== "Kotlin"
    ```kotlin
    packageName.set("com.example.db")
    ```
=== "Groovy"
    ```groovy
    packageName = "com.example.db"
    ```

----

### `srcDirs` {id="srcdirs"}

型: `ConfigurableFileCollection`

プラグインが `.sq` および `.sqm` ファイルを検索するフォルダのコレクションです。

デフォルトは `src/[prefix]main/sqldelight` で、プレフィックスは適用されているKotlinプラグインによって異なります（例：マルチプラットフォームの場合は `common`）。

=== "Kotlin"
    ```kotlin
    srcDirs.setFrom("src/main/sqldelight")
    ```
=== "Groovy"
    ```groovy
    srcDirs = ['src/main/sqldelight']
    ```

#### `srcDirs(vararg objects: Any)` {id="srcdirsvararg-objects-any"}

プラグインが `.sq` および `.sqm` ファイルを検索するオブジェクトのコレクションです。

=== "Kotlin"
    ```kotlin
    srcDirs("src/main/sqldelight", "main/sqldelight")
    ```
=== "Groovy"
    ```groovy
    srcDirs('src/main/sqldelight', 'main/sqldelight')
    ```

----

### `schemaOutputDirectory` {id="schemaoutputdirectory"}

型: `DirectoryProperty`

プロジェクトルートからの相対パスで、`.db` スキーマファイルを保存するディレクトリです。
これらのファイルは、マイグレーションによって最新のスキーマを持つデータベースが生成されることを検証するために使用されます。

デフォルトは `null` です。
`null` の場合、マイグレーション検証タスクは作成されません。

=== "Kotlin"
    ```kotlin
    schemaOutputDirectory.set(file("src/main/sqldelight/databases"))
    ```
=== "Groovy"
    ```groovy
    schemaOutputDirectory = file("src/main/sqldelight/databases")
    ```

----

### `dependency` {id="dependency"}

型: `Project`

必要に応じて、他のGradleプロジェクトに対するスキーマ依存関係を指定します（[下記参照](#schema-dependencies)）。

=== "Kotlin"
    ```kotlin
    dependency(project(":other-project"))
    ```
=== "Groovy"
    ```groovy
    dependency project(":other-project")
    ```

----

### `dialect` {id="dialect"}

型: `String` または `Provider<MinimalExternalModuleDependency>`

対象とするSQLダイアレクト（方言）です。ダイアレクトはGradle依存関係を使用して選択します。
これらの依存関係は `app.cash.sqldelight:{dialect module}:{{ versions.sqldelight }}` として指定できます。
利用可能なダイアレクトは下記を参照してください。

Androidプロジェクトの場合、SQLiteバージョンは `minSdk` に基づいて自動的に選択されます。
それ以外の場合は、デフォルトでSQLite 3.18になります。

利用可能なダイアレクト:

* HSQL: `hsql-dialect`
* MySQL: `mysql-dialect`
* PostgreSQL: `postgresql-dialect`
* SQLite 3.18: `sqlite-3-18-dialect`
* SQLite 3.24: `sqlite-3-24-dialect`
* SQLite 3.25: `sqlite-3-25-dialect`
* SQLite 3.30: `sqlite-3-30-dialect`
* SQLite 3.33: `sqlite-3-33-dialect`
* SQLite 3.35: `sqlite-3-35-dialect`
* SQLite 3.37: `sqlite-3-37-dialect`
* SQLite 3.38: `sqlite-3-38-dialect`
* SQLite 3.39: `sqlite-3-39-dialect`
* SQLite 3.44: `sqlite-3-44-dialect`
* SQLite 3.45: `sqlite-3-45-dialect`

=== "Kotlin"
    ```kotlin
    dialect("app.cash.sqldelight:sqlite-3-24-dialect:{{ versions.sqldelight }}")
    ```
=== "Groovy"
    ```groovy
    dialect 'app.cash.sqldelight:sqlite-3-24-dialect:{{ versions.sqldelight }}'
    ```

----

### `verifyMigrations` {id="verifymigrations"}

型: `Property<Boolean>`

trueに設定すると、マイグレーションファイルにエラーがある場合、ビルドプロセス中に失敗します。

デフォルトは `false` です。

=== "Kotlin"
    ```kotlin
    verifyMigrations.set(true)
    ```
=== "Groovy"
    ```groovy
    verifyMigrations = true
    ```

----

### `treatNullAsUnknownForEquality` {id="treatnullasunknownforequality"}

型: `Property<Boolean>`

trueに設定すると、SQLDelightは `IS` を使用した等価比較において、null許容型の値への置き換えを行いません。

デフォルトは `false` です。

=== "Kotlin"
    ```kotlin
    treatNullAsUnknownForEquality.set(true)
    ```
=== "Groovy"
    ```groovy
    treatNullAsUnknownForEquality = true
    ```

----

### `generateAsync` {id="generateasync"}

型: `Property<Boolean>`

trueに設定すると、SQLDelightは非同期ドライバーで使用するためのsuspendクエリメソッドを生成します。

デフォルトは `false` です。

=== "Kotlin"
    ```kotlin
    generateAsync.set(true)
    ```
=== "Groovy"
    ```groovy
    generateAsync = true
    ```

----

### `deriveSchemaFromMigrations` {id="deriveschemafrommigrations"}

型: `Property<Boolean>`

trueに設定すると、各マイグレーションが適用されたかのように、`.sqm` ファイルからデータベースのスキーマが導出されます。
falseの場合、スキーマは `.sq` ファイルで定義されます。

デフォルトは `false` です。

=== "Kotlin"
    ```kotlin
    deriveSchemaFromMigrations.set(true)
    ```
=== "Groovy"
    ```groovy
    deriveSchemaFromMigrations = true
    ```

----

### `expandSelectStar` {id="expandselectstar"}

型: `Property<Boolean>`

trueに設定すると、SQLDelightは `SELECT *` 文を書き換えて、結果となる実際の各カラムを明示的に参照するようにします。

たとえば、以下の `getAll` クエリは
```sql
CREATE TABLE hockey_player (
  id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  number INTEGER NOT NULL
);

getAll:
SELECT * FROM hockey_player;
```
`SELECT hockey_player.id, hockey_player.name, hockey_player.number FROM hockey_player;` に書き換えられます。

デフォルトは `true` です。

=== "Kotlin"
    ```kotlin
    expandSelectStar.set(true)
    ```
=== "Groovy"
    ```groovy
    expandSelectStar = true
    ```

----

### `codegenExcludedColumns` {id="codegenexcludedcolumns"}

型: `SetProperty<String>`

生成されたモデルおよび展開された `SELECT *` プロジェクションから除外する `table.column` 値のセットです。
テーブル名とカラム名は、SQLDelightスキーマソースと同じ大文字・小文字を使用する必要があります。
これはコード生成にのみ影響し、SQLスキーマや生成されるマイグレーションの出力は変更しません。

これは、後続のスキーママイグレーションでカラムが削除（DROP）される前に、生成されるKotlin APIを先行して更新するために使用できます。
設定されたテーブルまたはカラムが存在しない場合、あるいはモデルにバインドされたINSERT、`SELECT` の結果カラム、または `RETURNING` 句でコード生成除外カラムが明示的に指定されている場合、SQLDelightはコンパイルエラーを発生させます。
これはコード生成のみに影響するため、カラムが削除されるまでの間、まだ存在している除外カラムを書き込みから省略できるようにする責任はアプリケーション側にあります（例：null許容カラムにする、またはデフォルト値を設定するなど）。

`.sq` ファイルに `CREATE TABLE` スキーマ定義が含まれている場合は、物理的なスキーママイグレーションによって削除されるまで、スキーマ定義内にその除外カラムを残しておいてください。そのカラムへの明示的なクエリ参照は削除しますが、スキーマソースは現在のデータベース構造を反映したままにしておきます。

デフォルトは空です。

=== "Kotlin"
    ```kotlin
    codegenExcludedColumns.set(setOf("hockey_player.number"))
    ```
=== "Groovy"
    ```groovy
    codegenExcludedColumns = ["hockey_player.number"]
    ```

{% include 'common/gradle-dependencies.md' %}