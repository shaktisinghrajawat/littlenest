/*
The MIT License (MIT)
Copyright (c) 2013 pwlin - pwlin05@gmail.com
*/

#import "FileOpener2.h"
#import <Cordova/CDV.h>
#import <QuartzCore/QuartzCore.h>
#import <MobileCoreServices/MobileCoreServices.h>

@implementation FileOpener2
@synthesize controller = docController;

CDVPluginResult* pluginResult = nil;
NSString* callbackId = nil;

- (void) open: (CDVInvokedUrlCommand*)command {
    callbackId = command.callbackId;
    NSString *path = [command.arguments objectAtIndex:0];
    NSString *contentType = [command.arguments objectAtIndex:1];
    BOOL showPreview = YES;

    if ([command.arguments count] >= 3) {
        showPreview = [[command.arguments objectAtIndex:2] boolValue];
    }

    CDVViewController* cont = (CDVViewController*)[super viewController];
    self.cdvViewController = cont;
    NSString *uti = nil;

    if ([contentType length] == 0) {
        NSArray *dotParts = [path componentsSeparatedByString:@"."];
        NSString *fileExt = [dotParts lastObject];
        uti = (__bridge NSString *)UTTypeCreatePreferredIdentifierForTag(kUTTagClassFilenameExtension, (__bridge CFStringRef)fileExt, NULL);
    } else {
        uti = (__bridge NSString *)UTTypeCreatePreferredIdentifierForTag(kUTTagClassMIMEType, (__bridge CFStringRef)contentType, NULL);
    }

    __weak typeof(self) weakSelf = self;

    dispatch_async(dispatch_get_main_queue(), ^{
        __strong typeof(self) strongSelf = weakSelf;
        if (!strongSelf) {
            return;
        }

        NSURL *fileURL = NULL;
        NSString *decodedPath = [path stringByRemovingPercentEncoding];

        if ([path isEqualToString:decodedPath]) {
            NSLog(@"Path parameter not encoded. Building file URL encoding it...");
            fileURL = [NSURL fileURLWithPath:[path stringByReplacingOccurrencesOfString:@"file://" withString:@""]];
        } else {
            NSLog(@"Path parameter already encoded. Building file URL without encoding it...");
            fileURL = [NSURL URLWithString:path];
        }

        NSString *localFile = fileURL.path;

        NSLog(@"looking for file at %@", fileURL);
        NSFileManager *fm = [NSFileManager defaultManager];

        if (![fm fileExistsAtPath:localFile]) {
            NSDictionary *jsonObj = @{@"status" : @"9", @"message" : @"File does not exist"};
            CDVPluginResult *pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:jsonObj];
            [strongSelf.commandDelegate sendPluginResult:pluginResult callbackId:command.callbackId];
            return;
        }

        strongSelf->docController = [UIDocumentInteractionController interactionControllerWithURL:fileURL];
        strongSelf->docController.delegate = strongSelf;
        strongSelf->docController.UTI = uti;

        CGRect rect;
        if ([command.arguments count] >= 4) {
            NSArray *positionValues = [command.arguments objectAtIndex:3];
            if (![positionValues isEqual:[NSNull null]] && [positionValues count] >= 2) {
                rect = CGRectMake(0, 0, [[positionValues objectAtIndex:0] floatValue], [[positionValues objectAtIndex:1] floatValue]);
            } else {
                rect = CGRectMake(0, 0, 0, 0);
            }
        } else {
            rect = CGRectMake(0, 0, cont.view.bounds.size.width, cont.view.bounds.size.height);
        }

        BOOL wasOpened = NO;

        if (showPreview) {
            wasOpened = [strongSelf->docController presentPreviewAnimated:NO];
        } else {
            wasOpened = [strongSelf->docController presentOpenInMenuFromRect:rect inView:cont.view animated:YES];
        }

        if (wasOpened) {
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsString:@""];
        } else {
            NSDictionary *jsonObj = @{@"status" : @"9", @"message" : @"Could not handle UTI"};
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:jsonObj];
            [strongSelf.commandDelegate sendPluginResult:pluginResult callbackId:callbackId];
        }
    });
}

@end

@implementation FileOpener2 (UIDocumentInteractionControllerDelegate)

- (void)documentInteractionControllerDidDismissOpenInMenu:(UIDocumentInteractionController *)controller {
    [self.commandDelegate sendPluginResult:pluginResult callbackId:callbackId];
}

- (void)documentInteractionControllerDidEndPreview:(UIDocumentInteractionController *)controller {
    [self.commandDelegate sendPluginResult:pluginResult callbackId:callbackId];
}

- (UIViewController *)documentInteractionControllerViewControllerForPreview:(UIDocumentInteractionController *)controller {
    UIViewController *presentingViewController = self.viewController;

    UIWindow *activeWindow = nil;
    if (@available(iOS 13.0, *)) {
        for (UIWindowScene *scene in [UIApplication sharedApplication].connectedScenes) {
            if (scene.activationState == UISceneActivationStateForegroundActive) {
                for (UIWindow *window in scene.windows) {
                    if (window.isKeyWindow) {
                        activeWindow = window;
                        break;
                    }
                }
                if (activeWindow) break;
            }
        }
    } else {
        activeWindow = [UIApplication sharedApplication].keyWindow;
    }

    if (presentingViewController.view.window != activeWindow) {
        presentingViewController = activeWindow.rootViewController;
    }

    while (presentingViewController.presentedViewController != nil &&
           ![presentingViewController.presentedViewController isBeingDismissed]) {
        presentingViewController = presentingViewController.presentedViewController;
    }

    return presentingViewController;
}

@end
