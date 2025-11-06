//
//  StreamNativeModule.m
//  CricclubsRNPOC
//
//  Created by Appala Naidu Uppada on 01/07/24.
//

#import "StreamNativeModule.h"
#import <React/RCTLog.h>
#import <UIKit/UIKit.h>
#import "cricclubs-Swift.h"

@implementation StreamNativeModule

RCT_EXPORT_MODULE();

RCT_EXPORT_METHOD(startStreaming:(NSString *)youtubeStreamKey
                  streamURL:(NSString *)streamURL
                  applicationName:(NSString *)applicationName
                  overlayURL:(NSString *)overlayURL
                  resolution:(NSString *)resolution
                  youtubePublicUrl:(NSString *)youtubePublicUrl
                  localRecordingPath:(NSString *)localRecordingPath)
{
  dispatch_async(dispatch_get_main_queue(), ^{ 
    UIStoryboard *storyboard = [UIStoryboard storyboardWithName:@"Stream" bundle:nil];
    StreamViewController *vc = [storyboard instantiateViewControllerWithIdentifier:@"StreamViewController"];
    vc.youtubeStreamKey = youtubeStreamKey;
    vc.streamURL = streamURL;
    vc.applicationName = applicationName;
    vc.overlayURL = overlayURL;
    vc.resolution = resolution;
    vc.youtubePublicUrl = youtubePublicUrl;
    vc.localRecordingPath = localRecordingPath;
    
    vc.modalPresentationStyle = UIModalPresentationFullScreen;
    UIViewController *rootViewController = [UIApplication sharedApplication].delegate.window.rootViewController;
    [rootViewController presentViewController:vc animated:YES completion:nil];
  });
}

@end
