pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "AndroidChessball"

include(":core")

val hasAndroidSdk =
    providers.environmentVariable("ANDROID_HOME").isPresent ||
        providers.environmentVariable("ANDROID_SDK_ROOT").isPresent ||
        file("local.properties").readTextOrNull()?.contains("sdk.dir=") == true

if (hasAndroidSdk) {
    include(":app")
}

fun File.readTextOrNull(): String? =
    if (isFile) readText() else null
