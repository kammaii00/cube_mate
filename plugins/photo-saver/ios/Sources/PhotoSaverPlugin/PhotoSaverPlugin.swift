import Capacitor
import Foundation
import Photos

/// 그림(PNG)을 사진첩에 바로 저장한다. '사진 추가만' 권한을 쓰므로 사진첩에 있는 다른 사진은 볼 수 없다.
@objc(PhotoSaverPlugin)
public class PhotoSaverPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "PhotoSaverPlugin"
    public let jsName = "PhotoSaver"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "save", returnType: CAPPluginReturnPromise)
    ]

    /// 권한을 확인하고(처음 한 번 허용 창) 사진첩에 추가한다. 허용하지 않았으면 DENIED로 알린다
    @objc func save(_ call: CAPPluginCall) {
        guard let base64 = call.getString("base64"), let data = Data(base64Encoded: base64) else {
            call.reject("No image data", "FAILED")
            return
        }
        PHPhotoLibrary.requestAuthorization(for: .addOnly) { status in
            guard status == .authorized || status == .limited else {
                call.reject("Photo access denied", "DENIED")
                return
            }
            PHPhotoLibrary.shared().performChanges({
                PHAssetCreationRequest.forAsset().addResource(with: .photo, data: data, options: nil)
            }, completionHandler: { success, error in
                if success {
                    call.resolve()
                } else {
                    call.reject(error?.localizedDescription ?? "Save failed", "FAILED")
                }
            })
        }
    }
}
