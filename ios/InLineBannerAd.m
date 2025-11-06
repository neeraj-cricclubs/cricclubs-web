//
//  InLineBannerAd.m
//  cricclubs
//
//  Created by Charan on 25/07/25.
//

#import "InLineBannerAd.h"
#import <React/RCTLog.h>
#import <React/RCTComponent.h>
#import <React/RCTView.h>  // Add this import
#import <GoogleMobileAds/GoogleMobileAds.h>

@implementation InLineBannerAd {
  GADBannerView *_adBannerView;
}

- (instancetype)init
{
  self = [super init];
  if (self) {
    self.backgroundColor = UIColor.clearColor;
    
    [self loadAd];
  }
  return self;
}

- (void)layoutSubviews
{
  [super layoutSubviews];
  
  _adBannerView.center = self.center;
}

- (void)setAdUnitId:(NSString *)adUnitId
{
  if (![_adUnitId isEqualToString:adUnitId]) {
    _adUnitId = [adUnitId copy];
    if (_adUnitId) {
      [self loadAd];
    }
  }
}

- (void)loadAd
{
  if (!self.adUnitId) {
    return;
  }

  if (_adBannerView) {
    [_adBannerView removeFromSuperview];
    _adBannerView = nil;
  }

  GADAdSize adSize = GADCurrentOrientationInlineAdaptiveBannerAdSizeWithWidth(320);
  _adBannerView = [[GADBannerView alloc] initWithAdSize:adSize];
  _adBannerView.adUnitID = self.adUnitId;
  _adBannerView.rootViewController = [UIApplication sharedApplication].delegate.window.rootViewController;
  _adBannerView.delegate = self;

  [self addSubview:_adBannerView];

  GADRequest *request = [GADRequest request];
  [_adBannerView loadRequest:request];
}

#pragma mark - GADBannerViewDelegate

- (void)bannerViewDidReceiveAd:(GADBannerView *)bannerView
{
  RCTLogInfo(@"Ad loaded successfully");
  
  if (self.onPressEvent) {
    self.onPressEvent(@{@"dataFromNative": @"Hello!!!"});
  }
}

- (void)bannerView:(GADBannerView *)bannerView didFailToReceiveAdWithError:(NSError *)error
{
  RCTLogError(@"Ad failed to load: %@", error.localizedDescription);
}

@end
