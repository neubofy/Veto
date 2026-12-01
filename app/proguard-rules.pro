# Keep attributes needed by Gson and Kotlin reflection
-keepattributes Signature
-keepattributes *Annotation*
-keepattributes SourceFile,LineNumberTable

# Keep all Veto serialized data models (Settings, Allowlist, LogEntry, Location, etc.)
-keep class com.neubofy.veto.data.** { *; }
-keepclassmembers class com.neubofy.veto.data.** { *; }

# Keep Gson TypeToken subclasses
-keep class com.google.gson.reflect.TypeToken { *; }
-keep class * extends com.google.gson.reflect.TypeToken
