package com.hanzipath.app;

import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.webkit.PermissionRequest;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebChromeClient;

public class MainActivity extends BridgeActivity {
    private static final int REQUEST_RECORD_AUDIO_CODE = 2001;
    private PermissionRequest pendingWebPermissionRequest;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        if (bridge != null && bridge.getWebView() != null) {
            bridge.getWebView().setWebChromeClient(new BridgeWebChromeClient(bridge) {
                private void delegateToSuper(PermissionRequest request) {
                    super.onPermissionRequest(request);
                }

                @Override
                public void onPermissionRequest(final PermissionRequest request) {
                    if (request == null) return;
                    runOnUiThread(() -> {
                        boolean needsAudio = false;
                        String[] resources = request.getResources();
                        if (resources != null) {
                            for (String resource : resources) {
                                if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resource)) {
                                    needsAudio = true;
                                    break;
                                }
                            }
                        }

                        if (!needsAudio) {
                            delegateToSuper(request);
                            return;
                        }

                        if (ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.RECORD_AUDIO)
                            == PackageManager.PERMISSION_GRANTED) {
                            request.grant(request.getResources());
                            return;
                        }

                        if (pendingWebPermissionRequest != null) {
                            pendingWebPermissionRequest.deny();
                        }
                        pendingWebPermissionRequest = request;
                        ActivityCompat.requestPermissions(
                            MainActivity.this,
                            new String[] {
                                Manifest.permission.RECORD_AUDIO,
                                Manifest.permission.MODIFY_AUDIO_SETTINGS
                            },
                            REQUEST_RECORD_AUDIO_CODE
                        );
                    });
                }
            });
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        if (requestCode == REQUEST_RECORD_AUDIO_CODE) {
            PermissionRequest pending = pendingWebPermissionRequest;
            pendingWebPermissionRequest = null;
            if (pending != null) {
                boolean granted = ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO)
                    == PackageManager.PERMISSION_GRANTED;
                if (!granted && grantResults != null && grantResults.length > 0) {
                    granted = grantResults[0] == PackageManager.PERMISSION_GRANTED;
                }
                if (granted) {
                    pending.grant(pending.getResources());
                } else {
                    pending.deny();
                }
            }
            return;
        }
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
    }
}
