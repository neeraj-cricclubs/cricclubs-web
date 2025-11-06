#import "UserDefaultsModule.h"
#import <React/RCTLog.h>

  @implementation UserDefaultsModule

// Export the module to React Native
RCT_EXPORT_MODULE();

// Method to get a value from UserDefaults
RCT_EXPORT_METHOD(getValue:(NSString *)key
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
  NSString *value = [[NSUserDefaults standardUserDefaults] stringForKey:key];
  if (value) {
    resolve(value);
  } else {
    reject(@"NOT_FOUND", @"Key not found in UserDefaults", nil);
  }
}

// Method to get all keys and values from UserDefaults
RCT_EXPORT_METHOD(getAllValues:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
  NSDictionary *allValues = [[NSUserDefaults standardUserDefaults] dictionaryRepresentation];
  if (allValues) {
    resolve(allValues);
  } else {
    reject(@"NO_DATA", @"No data found in UserDefaults", nil);
  }
}

@end
