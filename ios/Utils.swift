//
//  Utils.swift
//  CricclubsRNPOC
//
//  Created by Appala Naidu Uppada on 01/07/24.
//

import Foundation
import UIKit

public let kYoutubeStreamKey : String = "YOUTUBESTREAMKEY"
public let kOverlayURL : String = "OVERLAYURL"
public let kResolution : String = "RESOLUTION"
public let kyoutubePublicUrl : String = "YOUTUBE_URL"
public let kLocalRecordingPath : String = "RECORDING_PATH"
public let kBitrate : String = "BITRATE"
public let streamUrl = "STREAM_URL"
public let applicationName = "APPLICATION_NAME"

public let kResolutionsList : [String] = ["192 * 144",
                                     "320 * 240",
                                     "426 * 240",
                                     "352 * 288",
                                     "480 * 360",
                                     "640 * 360",
                                     "640 * 480",
                                     "854 * 480",
                                     "960 * 540",
                                     "1280 * 720",
                                     "1920 * 1080",
                                     "2560 * 1440",
                                     "3840 * 2160",
                                     "7680 * 4032",
                                     "Standard144p",
                                     "Standard240p",
                                     "Standard288p",
                                     "Standard540p",
                                     "Standard480p",
                                     "Standard720p",
                                     "Standard1080p",
]

func showAlert(_ target: UIViewController, message: String?, title: String?, buttonTitle: String?) {
    let alert = UIAlertController(title: title, message: message, preferredStyle: .alert)
    
    let okAction = UIAlertAction(title: buttonTitle, style: .default) { (action) -> Void in
        alert.dismiss(animated: true, completion: nil)
    }
    
    alert.addAction(okAction)
    
    target.present(alert, animated: true, completion: nil)
}

public func getValue(_ key:String) -> Any?{
    return UserDefaults.standard.value(forKey: key)
}

public func setFor(_ value:Any?, key:String) {
    UserDefaults.standard.set(value, forKey: key)
}

public func removeObjectFor(_ key:String) {
    return UserDefaults.standard.removeObject(forKey: key)
}

func applyCornerRadius(to view: UIView, radius: CGFloat) {
    view.layer.cornerRadius = radius
    view.layer.masksToBounds = true
}

func applyCornerRadiusToLeft(view: UIView, radius: CGFloat = 8) {
    let path = UIBezierPath(
        roundedRect: view.bounds,
        byRoundingCorners: [.topLeft, .bottomLeft],
        cornerRadii: CGSize(width: radius, height: radius)
    )
    
    let shapeLayer = CAShapeLayer()
    shapeLayer.path = path.cgPath
    view.layer.mask = shapeLayer
}
