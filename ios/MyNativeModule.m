#import "MyNativeModule.h"
#import <React/RCTLog.h>
#import <GoogleMobileAds/GoogleMobileAds.h>

@implementation MyNativeModule

RCT_EXPORT_MODULE();

- (NSArray<NSString *> *)supportedEvents
{
  return @[@"myCustomEvent"];
}

RCT_EXPORT_METHOD(getData:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)
{
  NSDictionary *response = @{
    @"adShowStatus": @"AdStatus"
  };
  [self myNativeMethod];
  resolve(response);
}

- (void)myNativeMethod
{
  NSDictionary *params = @{
    @"adShowStatus": @(YES)
  };
  [self sendEventWithName:@"myCustomEvent" body:params];
}

@end
