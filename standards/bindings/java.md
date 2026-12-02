# Java Binding (Draft Stub)

Status: Draft stub. Not normative. Promoted to normative by an owner-approved release after the first adoption for code ([binding promotion](../../governance/authority-and-release.md#binding-promotion)); until then the class column of the coding core sets the minimum obligations.

Class: `application`. Applicability follows the `application` column in [coding-core.md](../coding-core.md); UI rules apply only where a VIEW exists.

## Purpose

Backends and standard-OS applications (Windows, macOS, Linux), mainly where a Java library is incorporated.

## Expected toolchain and mechanisms (proposed)

- Current LTS JDK pinned; Gradle or Maven with a lockfile and dependency verification.
- Error Prone or SpotBugs, Checkstyle or google-java-format; JUnit 5.
- Records and immutable collections for values (C-9); sealed result types across role boundaries (C-17).
- Module boundaries (JPMS or ArchUnit rules) for role import direction (C-2).
- Native access through the Foreign Function and Memory API in one module, under the [memory-unsafe code rules](../components/memory-unsafe-code.md).

## Rule matrix

To be completed. Until then, the `application` class column sets the minimum obligations.
