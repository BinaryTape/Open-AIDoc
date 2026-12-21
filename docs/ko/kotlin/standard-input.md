[//]: # (title: 표준 입력)

> Java Scanner는 다소 느린 도구입니다. 이 도구가 제공하는 특정한 기능이 반드시 필요한 경우에만 사용하세요.
> 그렇지 않은 경우에는 일반적으로 Kotlin의 `readln()` 함수를 사용하여 [표준 입력을 읽는](basic-syntax.md#read-from-the-standard-input) 것이 좋습니다.
>
{style="note"}

Java는 표준 입력으로부터 데이터를 읽기 위해 `Scanner` 클래스를 제공합니다. Kotlin에서는 표준 입력을 읽는 두 가지 주요 방법을 제공합니다. 
Java와 유사한 `Scanner` 클래스를 사용하는 방법과 `readln()` 함수를 사용하는 방법입니다.

## Java Scanner로 표준 입력 읽기 {id="read-from-the-standard-input-with-java-scanner"}

Java에서는 일반적으로 `System.in` 객체를 통해 표준 입력에 접근합니다. `Scanner` 클래스를 임포트하고, 
객체를 생성한 후 `.nextLine()` 및 `.nextInt()`와 같은 메서드를 사용하여 다양한 데이터 타입을 읽어야 합니다.

```java
// Java 구현
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);

        // 한 줄의 입력을 읽습니다. 예: Hi there!
        System.out.print("Enter a line: ");
        String line = scanner.nextLine();
        System.out.println("You entered: " + line);
        // You entered: Hi there!

        // 정수를 읽습니다. 예: 08081990
        System.out.print("Enter an integer: ");
        int number = scanner.nextInt();
        System.out.println("You entered: " + number);
        // You entered: 08081990

        scanner.close();
    }
}
```

### Kotlin에서 Java Scanner 사용하기 {id="use-java-scanner-in-kotlin"}

Kotlin과 Java 라이브러리 간의 상호 운용성 덕분에,
Kotlin 코드에서 별도의 설정 없이 바로 Java Scanner에 접근할 수 있습니다.

Kotlin에서 Java Scanner를 사용하려면 `Scanner` 클래스를 임포트하고, 표준 입력 스트림을 나타내며 데이터를 읽는 방식을 지정하는 `System.in` 객체를 전달하여 초기화해야 합니다.
문자열이 아닌 다른 값을 읽으려면 `.nextLine()`, `.next()`, `.nextInt()`와 같이 [사용 가능한 읽기 메서드](https://docs.oracle.com/javase/8/docs/api/java/util/Scanner.html)를 사용할 수 있습니다.

```kotlin
// Java Scanner 임포트
import java.util.Scanner

fun main() {
    // Scanner 초기화
    val scanner = Scanner(System.`in`)

    // 전체 문자열 한 줄을 읽습니다. 예: "Hello, Kotlin"
    val line = scanner.nextLine()
    print(line)
    // Hello, Kotlin

    // 문자열을 읽습니다. 예: "Hello"
    val string = scanner.next()
    print(string)
    // Hello

    // 숫자를 읽습니다. 예: 123
    val num = scanner.nextInt()
    print(num)
    // 123
}
```

Java Scanner로 입력을 읽을 때 유용한 다른 메서드로는 `.hasNext()`, `.useDelimiter()`, `.close()`가 있습니다.

* `.hasNext()` 메서드는 입력에 사용할 수 있는 데이터가 더 있는지 확인합니다. 순회할 요소가 남아 있으면 불리언(boolean) 값인 `true`를 반환하고, 입력에 더 이상 요소가 남아 있지 않으면 `false`를 반환합니다.

* `.useDelimiter()` 메서드는 입력 요소를 읽기 위한 구분자(delimiter)를 설정합니다. 기본 구분자는 공백(whitespaces)이지만, 다른 문자를 지정할 수도 있습니다. 
  예를 들어 `.useDelimiter(",")`는 쉼표로 구분된 입력 요소를 읽습니다.

* `.close()` 메서드는 Scanner와 연결된 입력 스트림을 닫아 Scanner를 사용해 입력을 더 이상 읽지 못하도록 합니다.

> Java Scanner 사용을 마친 후에는 항상 `.close()` 메서드를 사용하세요. Java Scanner를 닫으면
> 사용 중이던 리소스가 해제되고 프로그램이 올바르게 동작하도록 보장할 수 있습니다.
>
{style="note"}

## readln()으로 표준 입력 읽기 {id="read-from-the-standard-input-with-readln"}

Kotlin에는 Java Scanner 외에도 `readln()` 함수가 있습니다. 이는 입력을 읽는 가장 직관적인 방법입니다. 이 함수는 표준 입력에서 
한 줄의 텍스트를 읽어 문자열로 반환합니다.

```kotlin
// 문자열을 읽습니다. 예: Charlotte
val name = readln()

// 문자열을 읽고 정수로 변환합니다. 예: 43
val age = readln().toInt()

println("Hello, $name! You are $age years old.")
// Hello, Charlotte! You are 43 years old.
```

자세한 내용은 [표준 입력 읽기](read-standard-input.md)를 참고하세요.