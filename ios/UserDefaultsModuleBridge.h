//
//  UserDefaultsModuleBridge.h
//  cricclubs
//
//  Created by apple on 21/02/25.
//

#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(UserDefaultsModule, NSObject)

RCT_EXTERN_METHOD(getValue:(NSString *)key
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(getAllValues:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

@end
