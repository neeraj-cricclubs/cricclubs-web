//
//  InLineBannerAd.h
//  cricclubs
//
//  Created by Charan on 25/07/25.
//

#import <UIKit/UIKit.h>
#import <GoogleMobileAds/GoogleMobileAds.h>
#import <React/RCTComponent.h>
#import <React/RCTView.h>  // Add this import

@interface InLineBannerAd : RCTView <GADBannerViewDelegate>  // Change UIView to RCTView

@property (nonatomic, copy) RCTBubblingEventBlock onPressEvent;
@property (nonatomic, copy, nullable) NSString *adUnitId;

@end
