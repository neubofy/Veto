package com.neubofy.veto.utils

import android.content.Context
import com.google.android.gms.auth.api.signin.GoogleSignIn
import com.google.android.gms.auth.api.signin.GoogleSignInOptions
import com.google.android.gms.common.api.Scope
import com.neubofy.veto.data.Settings
import com.neubofy.veto.data.SettingsRepository
import org.json.JSONObject
import java.io.File
import java.io.OutputStreamWriter
import java.io.PrintWriter
import java.net.HttpURLConnection
import java.net.URL

object GoogleDriveUploader {

    private const val TAG = "GoogleDriveUploader"
    private const val DRIVE_API_URL = "https://www.googleapis.com/drive/v3/files"
    private const val DRIVE_UPLOAD_URL = "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart"
    private val inFlightUploads = java.util.Collections.synchronizedSet(mutableSetOf<String>())

    private fun getGso(): GoogleSignInOptions {
        return GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
            .requestEmail()
            .requestScopes(Scope("https://www.googleapis.com/auth/drive.file"))
            .build()
    }

    /**
     * Obtains a fresh token just-in-time synchronously.
     * Must be called from a background thread.
     */
    private fun getValidToken(context: Context): String {
        val account = GoogleSignIn.getLastSignedInAccount(context)
        val accountObj = account?.account ?: throw Exception("No Google account found. Please sign in.")
        val scope = "oauth2:https://www.googleapis.com/auth/drive.file"
        return com.google.android.gms.auth.GoogleAuthUtil.getToken(context, accountObj, scope)
    }

    fun setupDrive(context: Context, onSuccess: () -> Unit, onError: (String) -> Unit) {
        Thread {
            try {
                val token = getValidToken(context)
                val settings = SettingsRepository.getInstance(context)
                    
                    // 1. Find or create root 'Veto' folder
                    var rootId = findFolder(token, "Veto", "root")
                    if (rootId == null) {
                        rootId = createFolder(token, "Veto", "root")
                    }
                    if (rootId == null) throw Exception("Failed to setup root Veto folder")
                    
                    // 2. Find or create subfolders
                    val videoId = findFolder(token, "veto video", rootId) ?: createFolder(token, "veto video", rootId)
                    val photoId = findFolder(token, "veto photo", rootId) ?: createFolder(token, "veto photo", rootId)
                    val audioId = findFolder(token, "veto audio", rootId) ?: createFolder(token, "veto audio", rootId)
                    
                    if (videoId == null || photoId == null || audioId == null) {
                        throw Exception("Failed to setup subfolders")
                    }

                    val prefs = context.getSharedPreferences("veto_drive_prefs", Context.MODE_PRIVATE)
                    prefs.edit().apply {
                        putString("drive_folder_video", videoId)
                        putString("drive_folder_photo", photoId)
                        putString("drive_folder_audio", audioId)
                        apply()
                    }

                    context.log().i(TAG, "Google Drive setup complete")
                onSuccess()
            } catch (e: Exception) {
                context.log().e(TAG, "Setup failed: ${e.message}")
                onError(e.message ?: "Unknown error during setup")
            }
        }.start()
    }

    private fun releaseToPublicDownloads(context: Context, file: File, type: String) {
        try {
            val fileName = "Veto_${type.uppercase()}_${file.name}"
            val mimeType = when (type) {
                "video" -> "video/mp4"
                "audio" -> "audio/mp4"
                else -> "image/jpeg"
            }

            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.Q) {
                val contentValues = android.content.ContentValues().apply {
                    put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, fileName)
                    put(android.provider.MediaStore.MediaColumns.MIME_TYPE, mimeType)
                    put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH, android.os.Environment.DIRECTORY_DOWNLOADS + "/Veto")
                }
                val resolver = context.contentResolver
                val uri = resolver.insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, contentValues)
                if (uri != null) {
                    resolver.openOutputStream(uri)?.use { output ->
                        file.inputStream().use { input -> input.copyTo(output) }
                    }
                    context.log().i(TAG, "Uploaded failed; released file to Public Downloads via MediaStore: $uri")
                    return
                }
            }

            // Legacy fallback for Android 9 and lower
            val downloadsDir = android.os.Environment.getExternalStoragePublicDirectory(android.os.Environment.DIRECTORY_DOWNLOADS)
            if (!downloadsDir.exists()) downloadsDir.mkdirs()
            val destFile = File(downloadsDir, fileName)
            file.copyTo(destFile, overwrite = true)
            context.log().i(TAG, "Uploaded failed; released file to Public Downloads: ${destFile.absolutePath}")
        } catch (e: Exception) {
            context.log().e(TAG, "Failed to release file to Public Downloads: ${e.message}")
        }
    }

    fun uploadFile(context: Context, file: File, mimeType: String, type: String, onSuccess: (String) -> Unit, onError: (String) -> Unit) {
        val fileKey = file.absolutePath
        if (!inFlightUploads.add(fileKey)) {
            context.log().i(TAG, "Skipping duplicate in-flight upload for ${file.name}")
            return
        }
        Thread {
            var uploadSuccessful = false
            try {
                val prefs = context.getSharedPreferences("veto_drive_prefs", Context.MODE_PRIVATE)
                val folderId = when (type) {
                    "video" -> prefs.getString("drive_folder_video", null)
                    "audio" -> prefs.getString("drive_folder_audio", null)
                    else -> prefs.getString("drive_folder_photo", null)
                }

                if (folderId == null) {
                    onError("Drive folder not setup. Please setup Drive in Account Settings.")
                    return@Thread
                }

                var attempt = 0
                while (attempt < 2) {
                    attempt++
                    val token = getValidToken(context)
                    val boundary = "==BOUNDARY=="
                    val url = URL(DRIVE_UPLOAD_URL)
                    val connection = url.openConnection() as HttpURLConnection
                    connection.connectTimeout = 30000
                    connection.readTimeout = 60000
                    connection.requestMethod = "POST"
                    connection.setRequestProperty("Authorization", "Bearer $token")
                    connection.setRequestProperty("Content-Type", "multipart/related; boundary=$boundary")
                    connection.doOutput = true
                    connection.setChunkedStreamingMode(64 * 1024)

                    val outputStream = connection.outputStream
                    val writer = PrintWriter(OutputStreamWriter(outputStream, "UTF-8"), true)

                    writer.append("--$boundary\r\n")
                    writer.append("Content-Type: application/json; charset=UTF-8\r\n\r\n")
                    val metadata = JSONObject()
                    metadata.put("name", file.name)
                    metadata.put("parents", org.json.JSONArray().put(folderId))
                    writer.append(metadata.toString()).append("\r\n")

                    writer.append("--$boundary\r\n")
                    writer.append("Content-Type: $mimeType\r\n\r\n")
                    writer.flush()

                    file.inputStream().use { input -> input.copyTo(outputStream) }
                    outputStream.flush()

                    writer.append("\r\n--$boundary--\r\n")
                    writer.flush()
                    writer.close()

                    val code = connection.responseCode
                    if (code in 200..299) {
                        uploadSuccessful = true
                        val response = connection.inputStream.bufferedReader().use { it.readText() }
                        val json = JSONObject(response)
                        val fileId = json.getString("id")

                        val linkUrl = URL("$DRIVE_API_URL/$fileId?fields=webViewLink")
                        val linkConn = linkUrl.openConnection() as HttpURLConnection
                        linkConn.connectTimeout = 15000
                        linkConn.readTimeout = 15000
                        linkConn.setRequestProperty("Authorization", "Bearer $token")
                        if (linkConn.responseCode in 200..299) {
                            val linkRes = linkConn.inputStream.bufferedReader().use { it.readText() }
                            val linkJson = JSONObject(linkRes)
                            onSuccess(linkJson.getString("webViewLink"))
                        } else {
                            onSuccess("https://drive.google.com/file/d/$fileId/view")
                        }
                        break
                    } else if (code == 401 && attempt == 1) {
                        context.log().w(TAG, "Drive returned 401; clearing cached OAuth token and retrying once.")
                        try { com.google.android.gms.auth.GoogleAuthUtil.clearToken(context, token) } catch (_: Exception) {}
                    } else {
                        val errorStream = connection.errorStream?.bufferedReader()?.use { it.readText() }
                        onError("Upload failed: $code $errorStream")
                        break
                    }
                }
            } catch (e: Exception) {
                onError("Upload exception: ${e.message}")
            } finally {
                inFlightUploads.remove(fileKey)
                // Only delete local capture after confirmed upload (never leak covert captures to public Downloads)
                if (uploadSuccessful && file.exists()) {
                    try {
                        file.delete()
                        context.log().i(TAG, "Cleaned up uploaded cache file: ${file.name}")
                    } catch (e: Exception) {
                        context.log().e(TAG, "Failed to clean up cache file: ${file.name}")
                    }
                }
            }
        }.start()
    }

    private fun findFolder(token: String, name: String, parentId: String): String? {
        val query = "mimeType='application/vnd.google-apps.folder' and name='$name' and '$parentId' in parents and trashed=false"
        val url = URL("$DRIVE_API_URL?q=${java.net.URLEncoder.encode(query, "UTF-8")}&fields=files(id)")
        val connection = url.openConnection() as HttpURLConnection
        connection.connectTimeout = 15000
        connection.readTimeout = 15000
        connection.setRequestProperty("Authorization", "Bearer $token")
        
        if (connection.responseCode in 200..299) {
            val response = connection.inputStream.bufferedReader().use { it.readText() }
            val json = JSONObject(response)
            val files = json.getJSONArray("files")
            if (files.length() > 0) {
                return files.getJSONObject(0).getString("id")
            }
        }
        return null
    }

    private fun createFolder(token: String, name: String, parentId: String): String? {
        val url = URL(DRIVE_API_URL)
        val connection = url.openConnection() as HttpURLConnection
        connection.connectTimeout = 15000
        connection.readTimeout = 15000
        connection.requestMethod = "POST"
        connection.setRequestProperty("Authorization", "Bearer $token")
        connection.setRequestProperty("Content-Type", "application/json")
        connection.doOutput = true

        val json = JSONObject()
        json.put("name", name)
        json.put("mimeType", "application/vnd.google-apps.folder")
        if (parentId != "root") {
            json.put("parents", org.json.JSONArray().put(parentId))
        }

        connection.outputStream.writer().use { it.write(json.toString()) }

        if (connection.responseCode in 200..299) {
            val response = connection.inputStream.bufferedReader().use { it.readText() }
            val resJson = JSONObject(response)
            return resJson.getString("id")
        }
        return null
    }
}
