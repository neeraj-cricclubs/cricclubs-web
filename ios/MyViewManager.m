#import "MyViewManager.h"
#import "MyView.h"

@implementation MyViewManager

RCT_EXPORT_MODULE(MyView)

- (UIView *)view
{
  return [[MyView alloc] init];
}

RCT_EXPORT_VIEW_PROPERTY(onPressEvent, RCTBubblingEventBlock)
RCT_EXPORT_VIEW_PROPERTY(adUnitId, NSString)

@end
