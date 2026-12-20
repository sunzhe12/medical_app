package cn.yaoanban.offline;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.util.UUID;

/** Only the selected camera gets a temporary grant for a single random cache file. */
public final class PhotoProvider extends ContentProvider {
    static final String HOST = "cn.yaoanban.offline.photo";
    private static final String PREFIX = "content://" + HOST + "/";

    static Uri create(Context context) throws IOException {
        Uri uri = Uri.parse(PREFIX + "shot-" + UUID.randomUUID() + ".jpg");
        if (!file(context, uri).createNewFile()) throw new IOException();
        return uri;
    }

    static File file(Context context, Uri uri) throws FileNotFoundException {
        String name = uri.getLastPathSegment();
        if (name == null || !name.matches("shot-[a-f0-9-]{36}\\.jpg")
                || !uri.toString().equals(PREFIX + name)) throw new FileNotFoundException();
        return new File(context.getCacheDir(), name);
    }

    @Override public boolean onCreate() {
        // This also expires images left behind by an interrupted recognition run.
        File[] stale = getContext().getCacheDir().listFiles(
            (dir, name) -> name.matches("shot-[a-f0-9-]{36}\\.jpg"));
        if (stale != null) for (File f : stale) f.delete();
        return true;
    }

    @Override public String getType(Uri uri) {
        return "image/jpeg";
    }

    @Override public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        File shot = file(getContext(), uri);
        // Do not let an expired URI be used to re-create a removed photo.
        int flags = ParcelFileDescriptor.parseMode(mode) & ~ParcelFileDescriptor.MODE_CREATE;
        return ParcelFileDescriptor.open(shot, flags);
    }

    @Override public Cursor query(Uri uri, String[] projection, String selection,
                                   String[] selectionArgs, String order) {
        try {
            File shot = file(getContext(), uri);
            if (!shot.isFile()) return null;
            String[] columns = projection != null ? projection :
                new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
            MatrixCursor result = new MatrixCursor(columns);
            MatrixCursor.RowBuilder row = result.newRow();
            for (String col : columns) {
                if (OpenableColumns.DISPLAY_NAME.equals(col)) row.add("medicine.jpg");
                else if (OpenableColumns.SIZE.equals(col)) row.add(shot.length());
                else row.add(null);
            }
            return result;
        } catch (FileNotFoundException e) {
            return null;
        }
    }

    @Override public int delete(Uri uri, String where, String[] args) { return 0; }
    @Override public int update(Uri uri, ContentValues values, String where, String[] args) { return 0; }
    @Override public Uri insert(Uri uri, ContentValues values) { return null; }
}
