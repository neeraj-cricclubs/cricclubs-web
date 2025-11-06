import Foundation
import React

@objc(RNBluetoothClassic)
class RNBluetoothClassic: NSObject, RCTBridgeModule {
    
    static func moduleName() -> String! {
        return "RNBluetoothClassic"
    }
    
    @objc var bridge: RCTBridge!
    
    static func requiresMainQueueSetup() -> Bool {
        return false
    }
    
    func constantsToExport() -> [AnyHashable : Any]! {
        return [:]
    }
    
    // Stub implementations that return "not supported" or empty results
    
    @objc
    func isBluetoothEnabled(
        _ resolve: RCTPromiseResolveBlock,
        rejecter reject: RCTPromiseRejectBlock
    ) -> Void {
        resolve(false) // Always return false on iOS
    }
    
    @objc
    func getBondedDevices(
        _ resolve: RCTPromiseResolveBlock,
        rejecter reject: RCTPromiseRejectBlock
    ) -> Void {
        resolve([]) // Return empty array
    }
    
    @objc
    func connectToDevice(
        _ deviceId: String,
        options: NSDictionary,
        resolver resolve: RCTPromiseResolveBlock,
        rejecter reject: RCTPromiseRejectBlock
    ) -> Void {
        let error = NSError(domain: "RNBluetoothClassic", code: 999, userInfo: [
            NSLocalizedDescriptionKey: "Bluetooth functionality not supported on iOS"
        ])
        reject("not_supported", "Bluetooth not supported on iOS", error)
    }
    
    @objc
    func disconnectFromDevice(
        _ deviceId: String,
        resolver resolve: RCTPromiseResolveBlock,
        rejecter reject: RCTPromiseRejectBlock
    ) -> Void {
        let error = NSError(domain: "RNBluetoothClassic", code: 999, userInfo: [
            NSLocalizedDescriptionKey: "Bluetooth functionality not supported on iOS"
        ])
        reject("not_supported", "Bluetooth not supported on iOS", error)
    }
    
    @objc
    func isDeviceConnected(
        _ deviceId: String,
        resolver resolve: RCTPromiseResolveBlock,
        rejecter reject: RCTPromiseRejectBlock
    ) -> Void {
        resolve(false)
    }
    
    @objc
    func getConnectedDevice(
        _ deviceId: String,
        resolver resolve: RCTPromiseResolveBlock,
        rejecter reject: RCTPromiseRejectBlock
    ) -> Void {
        let error = NSError(domain: "RNBluetoothClassic", code: 999, userInfo: [
            NSLocalizedDescriptionKey: "Bluetooth functionality not supported on iOS"
        ])
        reject("not_supported", "Bluetooth not supported on iOS", error)
    }
    
    @objc
    func getConnectedDevices(
        _ resolve: RCTPromiseResolveBlock,
        rejecter reject: RCTPromiseRejectBlock
    ) -> Void {
        resolve([])
    }
    
    @objc
    func writeToDevice(
        _ deviceId: String,
        withMessage message: String,
        resolver resolve: RCTPromiseResolveBlock,
        rejecter reject: RCTPromiseRejectBlock
    ) -> Void {
        let error = NSError(domain: "RNBluetoothClassic", code: 999, userInfo: [
            NSLocalizedDescriptionKey: "Bluetooth functionality not supported on iOS"
        ])
        reject("not_supported", "Bluetooth not supported on iOS", error)
    }
    
    @objc
    func readFromDevice(
        _ deviceId: String,
        resolver resolve: RCTPromiseResolveBlock,
        rejecter reject: RCTPromiseRejectBlock
    ) -> Void {
        let error = NSError(domain: "RNBluetoothClassic", code: 999, userInfo: [
            NSLocalizedDescriptionKey: "Bluetooth functionality not supported on iOS"
        ])
        reject("not_supported", "Bluetooth not supported on iOS", error)
    }
    
    @objc
    func clearFromDevice(
        _ deviceId: String,
        resolver resolve: RCTPromiseResolveBlock,
        rejecter reject: RCTPromiseRejectBlock
    ) {
        let error = NSError(domain: "RNBluetoothClassic", code: 999, userInfo: [
            NSLocalizedDescriptionKey: "Bluetooth functionality not supported on iOS"
        ])
        reject("not_supported", "Bluetooth not supported on iOS", error)
    }
    
    @objc
    func availableFromDevice(
        _ deviceId: String,
        resolver resolve: RCTPromiseResolveBlock,
        rejecter reject: RCTPromiseRejectBlock
    ) {
        resolve(0)
    }
    
    @objc
    func addListener(_ requestedEvent: String) {
        // Do nothing
    }
    
    @objc
    func removeListener(_ requestedEvent: String) {
        // Do nothing
    }
    
    @objc
    func removeAllListeners(_ requestedEvent: String) {
        // Do nothing
    }
}