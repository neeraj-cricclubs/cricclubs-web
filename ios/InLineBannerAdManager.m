//
//  InLineBannerAdManager.m
//  cricclubs
//
//  Created by Charan on 25/07/25.
//

#import "InLineBannerAdManager.h"
#import "InLineBannerAd.h"

@implementation InLineBannerAdManager

RCT_EXPORT_MODULE(InLineBannerAd)

- (UIView *)view
{
  return [[InLineBannerAd alloc] init];
}

RCT_EXPORT_VIEW_PROPERTY(onPressEvent, RCTBubblingEventBlock)
RCT_EXPORT_VIEW_PROPERTY(adUnitId, NSString)

@end
