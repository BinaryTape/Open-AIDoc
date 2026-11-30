[//]: # (title: Java 어노테이션 프로세싱과 KSP 매핑 레퍼런스)

<web-summary>Java 어노테이션 프로세싱 API가 KSP에 어떻게 매핑되는지 확인하고 프로그램 요소, 타입 및 일반적인 작업에 대한 KSP 대응 항목을 알아보세요.</web-summary>

다음 표는 Java 어노테이션 프로세싱(Annotation Processing) API를 Kotlin Symbol Processing (KSP)의 대응 항목과 매핑합니다.

## 프로그램 요소 {id="program-elements"}

| **Java**               | **KSP에서 가장 유사한 기능**                  | **참고 사항**                                  |
| ---------------------- | -------------------------------------------- | ---------------------------------------------- |
| `AnnotationMirror`     | `KSAnnotation`                               |                                                |
| `AnnotationValue`      | `KSValueArgument`                            |                                                |
| `Element`              | `KSDeclaration` / `KSDeclarationContainer`   |                                                |
| `ExecutableElement`    | `KSFunctionDeclaration`                      |                                                |
| `PackageElement`       | `KSFile`                                     | KSP는 패키지를 프로그램 요소로 모델링하지 않습니다 |
| `Parameterizable`      | `KSDeclaration`                              |                                                |
| `QualifiedNameable`    | `KSDeclaration`                              |                                                |
| `TypeElement`          | `KSClassDeclaration`                         |                                                |
| `TypeParameterElement` | `KSTypeParameter`                            |                                                |
| `VariableElement`      | `KSValueParameter` / `KSPropertyDeclaration` |                                                |

## 타입 {id="types"}

KSP는 확인되지 않은(unresolved) 타입을 `KSTypeReference`로 표현하며 명시적인 타입 해석(type resolution)을 필요로 합니다.
선언부나 널 가능성(nullability)을 검사하는 등 내부 `KSType`이 필요한 경우 `KSTypeReference.resolve()`를 호출하세요. 자세한 내용은 [타입을 해석해야 하는 시점](ksp-kotlin-model.md#when-to-resolve-types)을 참조하세요.

| **Java**           | **KSP에서 가장 유사한 기능**        | **참고 사항**                                                                                                                  |
| ------------------ | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `ArrayType`        | `KSBuiltIns.arrayType`             | `Array<T>`에만 해당합니다. 원시 타입(primitive) 배열은 전용 클래스로 매핑됩니다(예: `int[]`는 `IntArray`로 매핑).                    |
| `DeclaredType`     | `KSType` / `KSClassifierReference` |                                                                                                                                |
| `ErrorType`        | `KSType.isError`                   |                                                                                                                                |
| `ExecutableType`   | `KSType` / `KSCallableReference`   |                                                                                                                                |
| `IntersectionType` | `KSType` / `KSTypeParameter`       |                                                                                                                                |
| `NoType`           | `KSBuiltIns.unitType`              | Kotlin은 `void` 대신 [`Unit`](functions.md#unit-returning-functions)을 사용합니다. 다른 `NoType` 종류는 KSP에 대응 항목이 없습니다. |
| `NullType`         |                                    | KSP에는 해당 없음                                                                                                              |
| `PrimitiveType`    | `KSBuiltIns`                       | Kotlin 기본 내장 타입은 JVM에서 박싱(boxed)될 수 있습니다                                                                      |
| `ReferenceType`    | `KSTypeReference`                  |                                                                                                                                |
| `TypeMirror`       | `KSType`                           |                                                                                                                                |
| `TypeVariable`     | `KSTypeParameter`                  |                                                                                                                                |
| `UnionType`        | 해당 없음                          | Kotlin은 catch 블록당 하나의 타입만 가집니다. `UnionType`은 Java 어노테이션 프로세서에서도 관찰할 수 없습니다.                     |
| `WildcardType`     | `KSType` / `KSTypeArgument`        |                                                                                                                                |

## 기타 {id="miscellaneous"}

| **Java**                       | **KSP에서 가장 유사한 기능**     | **참고 사항**                                                                              |
| ------------------------------ | ------------------------------- | ------------------------------------------------------------------------------------------ |
| `Name`                         | `KSName`                        |                                                                                            |
| `ElementKind`                  | `ClassKind` / `FunctionKind`    |                                                                                            |
| `Modifier`                     | `Modifier`                      |                                                                                            |
| `NestingKind`                  | `ClassKind` / `FunctionKind`    |                                                                                            |
| `AnnotationValueVisitor`       |                                 |                                                                                            |
| `ElementVisitor`               | `KSVisitor`                     |                                                                                            |
| `AnnotatedConstruct`           | `KSAnnotated`                   |                                                                                            |
| `TypeVisitor`                  |                                 |                                                                                            |
| `TypeKind`                     | `KSBuiltIns`                    | 기본 내장 타입에는 `KSBuiltIns`를 사용하세요. 선언된 타입의 경우 `KSClassDeclaration`을 검사하세요. |
| `ElementFilter`                | `Collection.filterIsInstance()` |                                                                                            |
| `ElementKindVisitor`           | `KSVisitor`                     |                                                                                            |
| `ElementScanner`               | `KSTopDownVisitor`              |                                                                                            |
| `SimpleAnnotationValueVisitor` |                                 | KSP에서는 불필요                                                                           |
| `SimpleElementVisitor`         | `KSVisitor`                     |                                                                                            |
| `SimpleTypeVisitor`            |                                 |                                                                                            |
| `TypeKindVisitor`              |                                 |                                                                                            |
| `Types`                        | `Resolver` / `utils`            | 일부 `utils`는 심볼 인터페이스에도 통합되어 있습니다                                       |
| `Elements`                     | `Resolver` / `utils`            |                                                                                            |

## 세부 사항 {id="details"}

다음 표는 Java 어노테이션 프로세싱 API의 개별 작업을 KSP로 수행하는 방법을 보여줍니다.

> 나열된 KSP 함수 중 `getAnnotationsByType()`, `getJvmCheckedException()`,
> `mapToJvmSignature()`, `getDeclarationsFromPackage()` 등 일부는 실험적(experimental) 기능입니다. 이를 사용하려면
> `@OptIn(KspExperimental::class)`로 옵트인하세요.
>
{style="warning"}

### `AnnotationMirror` {id="annotationmirror"}

| **Java**            | **KSP 대응 항목**             |
| ------------------- | ----------------------------- |
| `getAnnotationType` | `ksAnnotation.annotationType` |
| `getElementValues`  | `ksAnnotation.arguments`      |

### `AnnotationValue` {id="annotationvalue"}

| **Java**   | **KSP 대응 항목**       |
| ---------- | ----------------------- |
| `getValue` | `ksValueArgument.value` |

### `Element` {id="element"}

| **Java**               | **KSP 대응 항목**                                                                                                |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `asType`               | `ksClassDeclaration.asType(...)`은 `KSClassDeclaration`에 대해서만 사용할 수 있습니다. 타입 인자를 제공해야 합니다. |
| `getAnnotation`        | `ksAnnotated.getAnnotationsByType()`                                                                             |
| `getAnnotationMirrors` | `ksDeclaration.annotations`                                                                                      |
| `getEnclosedElements`  | `ksDeclarationContainer.declarations`                                                                            |
| `getEnclosingElement`  | `ksDeclaration.parentDeclaration`                                                                                |
| `getKind`              | `ClassKind` 또는 `FunctionKind`에 따라 타입을 확인하고 캐스팅                                                      |
| `getModifiers`         | `ksDeclaration.modifiers`                                                                                        |
| `getSimpleName`        | `ksDeclaration.simpleName`                                                                                       |

### `ExecutableElement` {id="executableelement"}

| **Java**            | **KSP 대응 항목**                                                                                                                                         |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getDefaultValue`   | 어노테이션 멤버의 경우 `ksAnnotation.defaultArguments`                                                                                                     |
| `getParameters`     | `ksFunctionDeclaration.parameters`                                                                                                                         |
| `getReceiverType`   | 멤버 함수의 경우 `ksFunctionDeclaration.parentDeclaration`, 확장 함수의 경우 `ksFunctionDeclaration.extensionReceiver`                                      |
| `getReturnType`     | `ksFunctionDeclaration.returnType`                                                                                                                         |
| `getSimpleName`     | `ksFunctionDeclaration.simpleName`                                                                                                                         |
| `getThrownTypes`    | `resolver.getJvmCheckedException(ksFunctionDeclaration)`                                                                                                   |
| `getTypeParameters` | `ksFunctionDeclaration.typeParameters`                                                                                                                     |
| `isDefault`         | 상위 선언이 인터페이스이고 함수가 추상(`isAbstract`), 정적(`functionKind`) 또는 비공개(`isPrivate()`)가 아닌지 확인                                           |
| `isVarArgs`         | `ksFunctionDeclaration.parameters.any { it.isVararg }`                                                                                                     |

### `Parameterizable` {id="parameterizable"}

| **Java**            | **KSP 대응 항목**                      |
| ------------------- | -------------------------------------- |
| `getTypeParameters` | `ksDeclaration.typeParameters`         |

### `QualifiedNameable` {id="qualifiednameable"}

| **Java**           | **KSP 대응 항목**             |
| ------------------ | ----------------------------- |
| `getQualifiedName` | `ksDeclaration.qualifiedName` |

### `TypeElement` {id="typeelement"}

<table>
    <tr>
        <td><b>Java</b></td>
        <td><b>KSP 대응 항목</b></td>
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
// 각 상위 타입을 해석(resolve)하여 인터페이스인지 확인
ksClassDeclaration.superTypes
    .map { it.resolve() }
    .filter { (it.declaration as? KSClassDeclaration)?.classKind == ClassKind.INTERFACE }
```

</td>
    </tr>
    <tr>
        <td><code>getNestingKind</code></td>
        <td><code>KSClassDeclaration.parentDeclaration</code> 및 <code>inner</code> 변경자 확인</td>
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
// 각 상위 타입을 해석(resolve)하여 상위 클래스 탐색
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

| **Java**              | **KSP 대응 항목**                   |
| --------------------- | ----------------------------------- |
| `getBounds`           | `ksTypeParameter.bounds`            |
| `getEnclosingElement` | `ksTypeParameter.parentDeclaration` |
| `getGenericElement`   | `ksTypeParameter.parentDeclaration` |

### `VariableElement` {id="variableelement"}

| **Java**              | **KSP 대응 항목**                                                   |
| --------------------- | ------------------------------------------------------------------- |
| `getConstantValue`    | 지원되지 않습니다. KSP는 프로퍼티 초기화 식(initializer)에 대한 접근을 제공하지 않습니다. |
| `getEnclosingElement` | `ksValueParameter.parentDeclaration`                                |
| `getSimpleName`       | `ksValueParameter.simpleName`                                       |

### `ArrayType` {id="arraytype"}

| **Java**           | **KSP 대응 항목**                                                                                                                                       |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getComponentType` | `Array<T>`의 경우 `ksType.arguments.first().type?.resolve()`. 원시 타입 배열의 경우 `ksType.arguments`가 비어 있으므로 `KSBuiltIns`에서 일치하는 타입을 사용합니다. |

### `DeclaredType` {id="declaredtype"}

| **Java**           | **KSP 대응 항목**                      |
| ------------------ | -------------------------------------- |
| `asElement`        | `ksType.declaration`                   |
| `getEnclosingType` | `ksType.declaration.parentDeclaration` |
| `getTypeArguments` | `ksType.arguments`                     |

### `ExecutableType` {id="executabletype"}

> 함수의 `KSType`은 `FunctionN<T1, T2, ..., TN, R>` 계열로 표현되는 시그니처일 뿐입니다.
>
{style="note"}

| **Java**            | **KSP 대응 항목**                                                                       |
| ------------------- | --------------------------------------------------------------------------------------- |
| `getParameterTypes` | `ksType.declaration.typeParameters`, `ksFunctionDeclaration.parameters.map { it.type }` |
| `getReceiverType`   | `ksFunctionDeclaration.parentDeclaration.asType(...)`                                   |
| `getReturnType`     | `ksType.declaration.typeParameters.last()`                                              |
| `getThrownTypes`    | `resolver.getJvmCheckedException(ksFunctionDeclaration)`                                |
| `getTypeVariables`  | `ksFunctionDeclaration.typeParameters`                                                  |

### `IntersectionType` {id="intersectiontype"}

| **Java**    | **KSP 대응 항목**        |
| ----------- | ------------------------ |
| `getBounds` | `ksTypeParameter.bounds` |

### `TypeMirror` {id="typemirror"}

| **Java**  | **KSP 대응 항목**                                                                             |
| --------- | --------------------------------------------------------------------------------------------- |
| `getKind` | 원시 타입 및 `Unit` 타입의 경우 `KSBuiltIns`의 타입과 비교하고, 그렇지 않으면 선언된 타입과 비교 |

### `TypeVariable` {id="typevariable"}

| **Java**        | **KSP 대응 항목**                                                                                             |
| --------------- | ------------------------------------------------------------------------------------------------------------- |
| `asElement`     | `ksType.declaration`                                                                                          |
| `getLowerBound` | 지원되지 않습니다. Kotlin 타입 파라미터는 하위 바운드(lower bound)를 선언할 수 없으며, KSP는 캡처 변환(capture conversion)을 지원하지 않습니다. |
| `getUpperBound` | `ksTypeParameter.bounds`                                                                                      |

### `WildcardType` {id="wildcardtype"}

<table>
    <tr>
        <td><b>Java</b></td>
        <td><b>KSP 대응 항목</b></td>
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
        <td><b>KSP 대응 항목</b></td>
    </tr>
    <tr>
        <td><code>getAllAnnotationMirrors</code></td>
        <td><code>KSDeclaration.annotations</code></td>
    </tr>
    <tr>
        <td><code>getAllMembers</code></td>
        <td><code>ksClassDeclaration.getAllFunctions()</code> 및 <code>ksClassDeclaration.getAllProperties()</code></td>
    </tr>
    <tr>
        <td><code>getBinaryName</code></td>
        <td>직접적인 대응 항목이 없습니다. <code>resolver.mapToJvmSignature()</code>는 <a href="https://docs.oracle.com/javase/specs/jls/se13/html/jls-13.html#jls-13.1">바이너리 이름(binary name)</a>을 포함하는 클래스의 JVM 디스크립터(예: <code>Lcom/example/Outer$Inner;</code>)를 반환합니다.</td>
    </tr>
    <tr>
        <td><code>getConstantExpression</code></td>
        <td>KSP는 표현식이 아닌 상수 값을 제공합니다</td>
    </tr>
    <tr>
        <td><code>getDocComment</code></td>
        <td><code>ksDeclaration.docString</code></td>
    </tr>
    <tr>
        <td><code>getElementValuesWithDefaults</code></td>
        <td>생략된 인자의 기본값을 포함하는 <code>ksAnnotation.arguments</code></td>
    </tr>
    <tr>
        <td><code>getName</code></td>
        <td><code>resolver.getKSNameFromString()</code></td>
    </tr>
    <tr>
        <td><code>getPackageElement</code></td>
        <td>지원되지 않습니다. 패키지의 선언을 가져오려면 <code>resolver.getDeclarationsFromPackage()</code>를 사용하세요.</td>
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
        <td>지원되지 않음</td>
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
        <td>KSP는 대부분의 클래스에 기본적인 <code>toString()</code> 구현을 제공합니다</td>
    </tr>
</table>

### `Types`
{id="type-operations"}

| **Java**           | **KSP 대응 항목**                                                                    |
| ------------------ | ------------------------------------------------------------------------------------ |
| `asElement`        | `ksType.declaration`                                                                 |
| `asMemberOf`       | `ksPropertyDeclaration.asMemberOf()` / `ksFunctionDeclaration.asMemberOf()`          |
| `boxedClass`       | 불필요                                                                               |
| `capture`          | 지원되지 않음                                                                        |
| `contains`         | `KSType.isAssignableFrom()`                                                          |
| `directSupertypes` | `(ksType.declaration as KSClassDeclaration).superTypes`                              |
| `erasure`          | `ksType.starProjection()`                                                            |
| `getArrayType`     | `ksBuiltIns.arrayType.replace(...)`                                                  |
| `getDeclaredType`  | `ksClassDeclaration.asType(...)`                                                     |
| `getNoType`        | `ksBuiltIns.unitType` / `null`                                                       |
| `getNullType`      | 컨텍스트에 따라 `KSType.makeNullable()`이 유용할 수 있음                              |
| `getPrimitiveType` | 불필요, `KSBuiltIns` 확인                                                            |
| `getWildcardType`  | `KSTypeArgument`가 필요한 위치에서 `Variance` 사용                                   |
| `isAssignable`     | `ksType.isAssignableFrom()`                                                          |
| `isSameType`       | `ksType.equals()`                                                                    |
| `isSubsignature`   | `functionTypeA == functionTypeB` / `functionTypeA == functionTypeB.starProjection()` |
| `isSubtype`        | `ksType.isAssignableFrom()`                                                          |
| `unboxedType`      | 불필요                                                                               |

## 관련 항목 {id="see-also"}

* [KSP가 Kotlin 코드를 모델링하는 방법](ksp-kotlin-model.md)
* [kapt에서 KSP로 마이그레이션하기](ksp-kapt-migration.md)
* [Java 어노테이션 프로세서와 이에 대응하는 KSP 프로세서를 함께 작성한 예제 프로젝트](https://github.com/google/ksp/tree/main/examples/playground/processors/src/main/kotlin)