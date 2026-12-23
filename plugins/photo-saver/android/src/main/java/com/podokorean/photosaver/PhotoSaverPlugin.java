package com.podokorean.photosaver;

import android.Manifest;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.File;
import java.io.IOException;
import java.io.OutputStream;

/** 그림(PNG)을 갤러리의 Pictures/My First Cube 앨범에 바로 저장한다. 다른 사진은 읽지 않는다. */
@CapacitorPlugin(
    name = "PhotoSaver",
    permissions = { @Permission(strings = { Manifest.permission.WRITE_EXTERNAL_STORAGE }, alias = "storage") }
)
public class PhotoSaverPlugin extends Plugin {

    private static final String ALBUM = "My First Cube";

    /** 안드로이드 9 이하만 권한을 먼저 묻고, 10 이상은 바로 저장한다 */
    @PluginMethod
    public void save(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q && getPermissionState("storage") != PermissionState.GRANTED) {
            requestPermissionForAlias("storage", call, "afterPermission");
            return;
        }
        write(call);
    }

    /** 권한 창에 답한 뒤: 허용했으면 저장하고, 아니면 DENIED로 알린다 */
    @PermissionCallback
    private void afterPermission(PluginCall call) {
        if (getPermissionState("storage") == PermissionState.GRANTED) write(call);
        else call.reject("Photo access denied", "DENIED");
    }

    /** 갤러리에 빈 자리를 만들고 그림을 써 넣는다. 쓰다가 실패하면 빈 자리를 지운다 */
    private void write(PluginCall call) {
        ContentResolver resolver = getContext().getContentResolver();
        Uri uri = null;
        try {
            byte[] data = Base64.decode(call.getString("base64", ""), Base64.DEFAULT);
            if (data.length == 0) throw new IOException("No image data");
            uri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, describe(call.getString("fileName", "award")));
            if (uri == null) throw new IOException("No place to save");
            try (OutputStream out = resolver.openOutputStream(uri)) {
                if (out == null) throw new IOException("Cannot open the new image");
                out.write(data);
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentValues done = new ContentValues();
                done.put(MediaStore.Images.Media.IS_PENDING, 0);
                resolver.update(uri, done, null, null);
            }
            call.resolve();
        } catch (Exception e) {
            if (uri != null) resolver.delete(uri, null, null);
            call.reject(e.getMessage(), "FAILED");
        }
    }

    /** 갤러리에 등록할 정보(이름·종류·앨범 위치)를 만든다 */
    @SuppressWarnings("deprecation")
    private ContentValues describe(String fileName) throws IOException {
        // 파일 이름에 쓸 수 없는 글자는 밑줄로 바꾸고, 같은 이름과 겹치지 않게 시각을 붙인다
        String name = fileName.replaceAll("[\\\\/:*?\"<>|]", "_") + "-" + System.currentTimeMillis() + ".png";
        ContentValues values = new ContentValues();
        values.put(MediaStore.Images.Media.DISPLAY_NAME, name);
        values.put(MediaStore.Images.Media.MIME_TYPE, "image/png");
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            values.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/" + ALBUM);
            values.put(MediaStore.Images.Media.IS_PENDING, 1);
        } else {
            File album = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_PICTURES), ALBUM);
            if (!album.exists() && !album.mkdirs()) throw new IOException("Cannot make the album");
            values.put(MediaStore.Images.Media.DATA, new File(album, name).getAbsolutePath());
        }
        return values;
    }
}
