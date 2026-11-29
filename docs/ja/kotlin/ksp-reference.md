[//]: # (title: Javaアノテーション処理からKSPへのリファレンス)

<web-summary>Javaアノテーション処理APIがKSPにどのようにマッピングされるかを学び、プログラム要素、型、一般的な操作に対応するKSPの同等機能を確認できます。</web-summary>

以下の表は、Javaアノテーション処理APIをKotlin Symbol Processing（KSP）の対応する機能にマッピングしたものです。

## プログラム要素 {id="program-elements"}

| **Java**               | **KSPで最も近い機能**                        | **備考**                                       |
| ---------------------- | -------------------------------------------- | ---------------------------------------------- |
| `AnnotationMirror`     | `KSAnnotation`                               |                                                |
| `AnnotationValue`      | `KSValueArgument`                            |                                                |
| `Element`              | `KSDeclaration` / `KSDeclarationContainer`   |                                                |
| `ExecutableElement`    | `KSFunctionDeclaration`                      |                                                |
| `PackageElement`       | `KSFile`                                     | KSPはパッケージをプログラム要素としてモデル化しません |
| `Parameterizable`      | `KSDeclaration`                              |                                                |
| `QualifiedNameable`    | `KSDeclaration`                              |                                                |
| `TypeElement`          | `KSClassDeclaration`                         |                                                |
| `TypeParameterElement` | `KSTypeParameter`                            |                                                |
| `VariableElement`      | `KSValueParameter` / `KSPropertyDeclaration` |                                                |

## 型 {id="types"}

KSPは未解決の型を `KSTypeReference` として表現し、明示的な型の解決を必要とします。
宣言やnull許容性を調査するなど、基礎となる `KSType` が必要な場合は、`KSTypeReference.resolve()` を呼び出します。詳細については、[型を解決するタイミング](ksp-kotlin-model.md#when-to-resolve-types)を参照してください。

| **Java**           | **KSPで最も近い機能**              | **備考**                                                                                                                       |
| ------------------ | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `ArrayType`        | `KSBuiltIns.arrayType`             | `Array<T>` のみをカバーします。プリミティブ配列は専用のクラスにマップされます（例: `int[]` は `IntArray` にマップされます）。 |
| `DeclaredType`     | `KSType` / `KSClassifierReference` |                                                                                                                                |
| `ErrorType`        | `KSType.isError`                   |                                                                                                                                |
| `ExecutableType`   | `KSType` / `KSCallableReference`   |                                                                                                                                |
| `IntersectionType` | `KSType` / `KSTypeParameter`       |                                                                                                                                |
| `NoType`           | `KSBuiltIns.unitType`              | Kotlinでは `void` の代わりに [`Unit`](functions.md#unit-returning-functions) を使用します。その他の `NoType` の種類に対応するものはKSPにはありません。 |
| `NullType`         |                                    | KSPでは該当なし                                                                                                                |
| `PrimitiveType`    | `KSBuiltIns`                       | Kotlinの組み込み型はJVM上でボックス化される可能性があります                                                                     |
| `ReferenceType`    | `KSTypeReference`                  |                                                                                                                                |
| `TypeMirror`       | `KSType`                           |                                                                                                                                |
| `TypeVariable`     | `KSTypeParameter`                  |                                                                                                                                |
| `UnionType`        | 該当なし                           | Kotlinのcatchブロックには1つの型しか存在しません。`UnionType` はJavaのアノテーションプロセッサからでも観測できません。        |
| `WildcardType`     | `KSType` / `KSTypeArgument`        |                                                                                                                                |

## その他 {id="miscellaneous"}

| **Java**                       | **KSPで最も近い機能**           | **備考**                                                                                   |
| ------------------------------ | ------------------------------- | ------------------------------------------------------------------------------------------ |
| `Name`                         | `KSName`                        |                                                                                            |
| `ElementKind`                  | `ClassKind` / `FunctionKind`    |                                                                                            |
| `Modifier`                     | `Modifier`                      |                                                                                            |
| `NestingKind`                  | `ClassKind` / `FunctionKind`    |                                                                                            |
| `AnnotationValueVisitor`       |                                 |                                                                                            |
| `ElementVisitor`               | `KSVisitor`                     |                                                                                            |
| `AnnotatedConstruct`           | `KSAnnotated`                   |                                                                                            |
| `TypeVisitor`                  |                                 |                                                                                            |
| `TypeKind`                     | `KSBuiltIns`                    | 組み込み型には `KSBuiltIns` を使用します。宣言された型については、`KSClassDeclaration` を調査します。 |
| `ElementFilter`                | `Collection.filterIsInstance()` |                                                                                            |
| `ElementKindVisitor`           | `KSVisitor`                     |                                                                                            |
| `ElementScanner`               | `KSTopDownVisitor`              |                                                                                            |
| `SimpleAnnotationValueVisitor` |                                 | KSPでは不要                                                                                |
| `SimpleElementVisitor`         | `KSVisitor`                     |                                                                                            |
| `SimpleTypeVisitor`            |                                 |                                                                                            |
| `TypeKindVisitor`              |                                 |                                                                                            |
| `Types`                        | `Resolver` / `utils`            | 一部の `utils` はシンボルインターフェースにも統合されています                              |
| `Elements`                     | `Resolver` / `utils`            |                                                                                            |

## 詳細 {id="details"}

以下の表は、Javaアノテーション処理APIの個別の操作をKSPで実行する方法を示しています。

> `getAnnotationsByType()`、`getJvmCheckedException()`、`mapToJvmSignature()`、`getDeclarationsFromPackage()` など、記載されているKSP関数の一部は実験的（experimental）です。これらを使用するには、`@OptIn(KspExperimental::class)` でオプトインしてください。
>
{style="warning"}

### `AnnotationMirror` {id="annotationmirror"}

| **Java**            | **KSPでの同等機能**           |
| ------------------- | ----------------------------- |
| `getAnnotationType` | `ksAnnotation.annotationType` |
| `getElementValues`  | `ksAnnotation.arguments`      |

### `AnnotationValue` {id="annotationvalue"}

| **Java**   | **KSPでの同等機能**     |
| ---------- | ----------------------- |
| `getValue` | `ksValueArgument.value` |

### `Element` {id="element"}

| **Java**               | **KSPでの同等機能**                                                                                              |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `asType`               | `ksClassDeclaration.asType(...)` は `KSClassDeclaration` でのみ使用できます。型引数を指定する必要があります。     |
| `getAnnotation`        | `ksAnnotated.getAnnotationsByType()`                                                                             |
| `getAnnotationMirrors` | `ksDeclaration.annotations`                                                                                      |
| `getEnclosedElements`  | `ksDeclarationContainer.declarations`                                                                            |
| `getEnclosingElement`  | `ksDeclaration.parentDeclaration`                                                                                |
| `getKind`              | `ClassKind` または `FunctionKind` に従って型チェックとキャストを行います                                         |
| `getModifiers`         | `ksDeclaration.modifiers`                                                                                        |
| `getSimpleName`        | `ksDeclaration.simpleName`                                                                                       |

### `ExecutableElement` {id="executableelement"}

| **Java**            | **KSPでの同等機能**                                                                                                                                        |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getDefaultValue`   | アノテーションメンバーの場合は `ksAnnotation.defaultArguments`                                                                                             |
| `getParameters`     | `ksFunctionDeclaration.parameters`                                                                                                                         |
| `getReceiverType`   | メンバー関数の場合は `ksFunctionDeclaration.parentDeclaration`、拡張関数の場合は `ksFunctionDeclaration.extensionReceiver`                                  |
| `getReturnType`     | `ksFunctionDeclaration.returnType`                                                                                                                         |
| `getSimpleName`     | `ksFunctionDeclaration.simpleName`                                                                                                                         |
| `getThrownTypes`    | `resolver.getJvmCheckedException(ksFunctionDeclaration)`                                                                                                   |
| `getTypeParameters` | `ksFunctionDeclaration.typeParameters`                                                                                                                     |
| `isDefault`         | 親の宣言がインターフェースであり、関数が抽象（`isAbstract`）、静的（`functionKind`）、またはプライベート（`isPrivate()`）でないことを確認します            |
| `isVarArgs`         | `ksFunctionDeclaration.parameters.any { it.isVararg }`                                                                                                     |

### `Parameterizable` {id="parameterizable"}

| **Java**            | **KSPでの同等機能**                    |
| ------------------- | -------------------------------------- |
| `getTypeParameters` | `ksDeclaration.typeParameters`         |

### `QualifiedNameable` {id="qualifiednameable"}

| **Java**           | **KSPでの同等機能**           |
| ------------------ | ----------------------------- |
| `getQualifiedName` | `ksDeclaration.qualifiedName` |

### `TypeElement` {id="typeelement"}

<table>
    <tr>
        <td><b>Java</b></td>
        <td><b>KSPでの同等機能</b></td>
    </tr>
    <tr>
        <td><code>getEnclosedElements</code></td>
        <td><code>ksClassDeclaration.declarations</code></td>
    </tr>
    <tr>
        <td><code>getEnclosingElement</code></td>
        <td><code>ksClassDeclaration.parentDeclaration</code></td>
    </tr>
    <tr>
        <td><code>getInterfaces</code></td>
<td>

```kotlin
// 各スーパータイプを解決してインターフェースかどうかを確認
ksClassDeclaration.superTypes
    .map { it.resolve() }
    .filter { (it.declaration as? KSClassDeclaration)?.classKind == ClassKind.INTERFACE }
```

</td>
    </tr>
    <tr>
        <td><code>getNestingKind</code></td>
        <td><code>KSClassDeclaration.parentDeclaration</code> と <code>inner</code> 修飾子を確認します</td>
    </tr>
    <tr>
        <td><code>getQualifiedName</code></td>
        <td><code>ksClassDeclaration.qualifiedName</code></td>
    </tr>
    <tr>
        <td><code>getSimpleName</code></td>
        <td><code>ksClassDeclaration.simpleName</code></td>
    </tr>
    <tr>
        <td><code>getSuperclass</code></td>
<td>

```kotlin
// 各スーパータイプを解決してスーパークラスを検索
ksClassDeclaration.superTypes
    .map { it.resolve() }
    .firstOrNull { (it.declaration as? KSClassDeclaration)?.classKind == ClassKind.CLASS }
```

</td>
    </tr>
    <tr>
        <td><code>getTypeParameters</code></td>
        <td><code>ksClassDeclaration.typeParameters</code></td>
    </tr>
</table>

### `TypeParameterElement` {id="typeparameterelement"}

| **Java**              | **KSPでの同等機能**                 |
| --------------------- | ----------------------------------- |
| `getBounds`           | `ksTypeParameter.bounds`            |
| `getEnclosingElement` | `ksTypeParameter.parentDeclaration` |
| `getGenericElement`   | `ksTypeParameter.parentDeclaration` |

### `VariableElement` {id="variableelement"}

| **Java**              | **KSPでの同等機能**                                                 |
| --------------------- | ------------------------------------------------------------------- |
| `getConstantValue`    | サポートされていません。KSPはプロパティ初期化子へのアクセスを提供しません。 |
| `getEnclosingElement` | `ksValueParameter.parentDeclaration`                                |
| `getSimpleName`       | `ksValueParameter.simpleName`                                       |

### `ArrayType` {id="arraytype"}

| **Java**           | **KSPでの同等機能**                                                                                                                                      |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getComponentType` | `Array<T>` の場合は `ksType.arguments.first().type?.resolve()`。プリミティブ配列の場合、`ksType.arguments` は空であるため、`KSBuiltIns` から一致する型を使用します。 |

### `DeclaredType` {id="declaredtype"}

| **Java**           | **KSPでの同等機能**                    |
| ------------------ | -------------------------------------- |
| `asElement`        | `ksType.declaration`                   |
| `getEnclosingType` | `ksType.declaration.parentDeclaration` |
| `getTypeArguments` | `ksType.arguments`                     |

### `ExecutableType` {id="executabletype"}

> 関数の `KSType` は、`FunctionN<T1, T2, ..., TN, R>` ファミリによって表されるシグネチャにすぎません。
>
{style="note"}

| **Java**            | **KSPでの同等機能**                                                                     |
| ------------------- | --------------------------------------------------------------------------------------- |
| `getParameterTypes` | `ksType.declaration.typeParameters`、`ksFunctionDeclaration.parameters.map { it.type }` |
| `getReceiverType`   | `ksFunctionDeclaration.parentDeclaration.asType(...)`                                   |
| `getReturnType`     | `ksType.declaration.typeParameters.last()`                                              |
| `getThrownTypes`    | `resolver.getJvmCheckedException(ksFunctionDeclaration)`                                |
| `getTypeVariables`  | `ksFunctionDeclaration.typeParameters`                                                  |

### `IntersectionType` {id="intersectiontype"}

| **Java**    | **KSPでの同等機能**      |
| ----------- | ------------------------ |
| `getBounds` | `ksTypeParameter.bounds` |

### `TypeMirror` {id="typemirror"}

| **Java**  | **KSPでの同等機能**                                                                           |
| --------- | --------------------------------------------------------------------------------------------- |
| `getKind` | プリミティブ型や `Unit` 型については `KSBuiltIns` の型と比較し、それ以外は宣言された型と比較します |

### `TypeVariable` {id="typevariable"}

| **Java**        | **KSPでの同等機能**                                                                                           |
| --------------- | ------------------------------------------------------------------------------------------------------------- |
| `asElement`     | `ksType.declaration`                                                                                          |
| `getLowerBound` | サポートされていません。Kotlinの型パラメータは下限境界を宣言できず、KSPはキャプチャ変換をサポートしていません。 |
| `getUpperBound` | `ksTypeParameter.bounds`                                                                                      |

### `WildcardType` {id="wildcardtype"}

<table>
    <tr>
        <td><b>Java</b></td>
        <td><b>KSPでの同等機能</b></td>
    </tr>
    <tr>
        <td><code>getExtendsBound</code></td>
<td>

```kotlin
if (ksTypeArgument.variance == Variance.COVARIANT) ksTypeArgument.type else null
```

</td>
    </tr>
    <tr>
        <td><code>getSuperBound</code></td>
<td>

```kotlin
if (ksTypeArgument.variance == Variance.CONTRAVARIANT) ksTypeArgument.type else null
```

</td>
    </tr>
</table>

### `Elements` {id="elements"}

<table>
    <tr>
        <td><b>Java</b></td>
        <td><b>KSPでの同等機能</b></td>
    </tr>
    <tr>
        <td><code>getAllAnnotationMirrors</code></td>
        <td><code>KSDeclaration.annotations</code></td>
    </tr>
    <tr>
        <td><code>getAllMembers</code></td>
        <td><code>ksClassDeclaration.getAllFunctions()</code> および <code>ksClassDeclaration.getAllProperties()</code></td>
    </tr>
    <tr>
        <td><code>getBinaryName</code></td>
        <td>直接対応するものはありません。<code>resolver.mapToJvmSignature()</code> は、<a href="https://docs.oracle.com/javase/specs/jls/se13/html/jls-13.html#jls-13.1">バイナリ名</a>を含む、クラスのJVM記述子（<code>Lcom/example/Outer$Inner;</code> など）を返します</td>
    </tr>
    <tr>
        <td><code>getConstantExpression</code></td>
        <td>KSPは式ではなく定数値を提供します</td>
    </tr>
    <tr>
        <td><code>getDocComment</code></td>
        <td><code>ksDeclaration.docString</code></td>
    </tr>
    <tr>
        <td><code>getElementValuesWithDefaults</code></td>
        <td>省略された引数のデフォルト値を含む <code>ksAnnotation.arguments</code></td>
    </tr>
    <tr>
        <td><code>getName</code></td>
        <td><code>resolver.getKSNameFromString()</code></td>
    </tr>
    <tr>
        <td><code>getPackageElement</code></td>
        <td>サポートされていません。パッケージ内の宣言を取得するには、<code>resolver.getDeclarationsFromPackage()</code> を使用します。</td>
    </tr>
    <tr>
        <td><code>getPackageOf</code></td>
        <td><code>ksDeclaration.packageName</code></td>
    </tr>
    <tr>
        <td><code>getTypeElement</code></td>
        <td><code>Resolver.getClassDeclarationByName()</code></td>
    </tr>
    <tr>
        <td><code>hides</code></td>
        <td>サポートされていません</td>
    </tr>
    <tr>
        <td><code>isDeprecated</code></td>
<td>

```kotlin
ksDeclaration.annotations.any {
    it.annotationType.resolve().declaration.qualifiedName?.asString() == Deprecated::class.qualifiedName
}
```

</td>
    </tr>
    <tr>
        <td><code>overrides</code></td>
        <td><code>resolver.overrides()</code></td>
    </tr>
    <tr>
        <td><code>printElements</code></td>
        <td>KSPはほとんどのクラスに基本的な <code>toString()</code> の実装を持っています</td>
    </tr>
</table>

### `Types`
{id="type-operations"}

| **Java**           | **KSPでの同等機能**                                                                  |
| ------------------ | ------------------------------------------------------------------------------------ |
| `asElement`        | `ksType.declaration`                                                                 |
| `asMemberOf`       | `ksPropertyDeclaration.asMemberOf()` / `ksFunctionDeclaration.asMemberOf()`          |
| `boxedClass`       | 不要                                                                                 |
| `capture`          | サポートされていません                                                               |
| `contains`         | `KSType.isAssignableFrom()`                                                          |
| `directSupertypes` | `(ksType.declaration as KSClassDeclaration).superTypes`                              |
| `erasure`          | `ksType.starProjection()`                                                            |
| `getArrayType`     | `ksBuiltIns.arrayType.replace(...)`                                                  |
| `getDeclaredType`  | `ksClassDeclaration.asType(...)`                                                     |
| `getNoType`        | `ksBuiltIns.unitType` / `null`                                                       |
| `getNullType`      | コンテキストによっては、`KSType.makeNullable()` が有用な場合があります               |
| `getPrimitiveType` | 不要。`KSBuiltIns` を確認してください                                                |
| `getWildcardType`  | `KSTypeArgument` が期待される場所で `Variance` を使用します                           |
| `isAssignable`     | `ksType.isAssignableFrom()`                                                          |
| `isSameType`       | `ksType.equals()`                                                                    |
| `isSubsignature`   | `functionTypeA == functionTypeB` / `functionTypeA == functionTypeB.starProjection()` |
| `isSubtype`        | `ksType.isAssignableFrom()`                                                          |
| `unboxedType`      | 不要                                                                                 |

## 関連項目 {id="see-also"}

* [KSPがKotlinコードをモデル化する方法](ksp-kotlin-model.md)
* [kaptからKSPへの移行](ksp-kapt-migration.md)
* [Javaアノテーションプロセッサとそれに対応するKSPプロセッサが併記されたサンプルプロジェクト](https://github.com/google/ksp/tree/main/examples/playground/processors/src/main/kotlin)