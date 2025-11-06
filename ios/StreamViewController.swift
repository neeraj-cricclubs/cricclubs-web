//
//  StreamViewController.swift
//  CricclubsRNPOC
//
//  Created by Appala Naidu Uppada on 01/07/24.
//

import UIKit
import StreamaxiaSDK

class StreamViewController: UIViewController {
  @objc
  var youtubeStreamKey: String?
  @objc
  var streamURL: String?
  @objc
  var applicationName: String?
  @objc
  var overlayURL: String?
  @objc
  var resolution: String?
  @objc
  var youtubePublicUrl: String?
  @objc
  var localRecordingPath: String?
  
  //MARK: Properties
  var userDict = [String: Any]()
  
  // MARK: - Private Constants -
  fileprivate let kStartButtonTag: NSInteger = 0
  
  fileprivate let kStopButtonTag: NSInteger = 1


  
  @IBOutlet weak var settingsButtonPlaceholderView: UIView! {
    didSet {
      applyCornerRadius(to: settingsButtonPlaceholderView, radius: 15)
      let tapGesture = UITapGestureRecognizer(target: self, action: #selector(onClickSettingsPlaceholderView))
      settingsButtonPlaceholderView.addGestureRecognizer(tapGesture)
    }
  }
  
  @objc func onClickSettingsPlaceholderView() {
    handleSettingsAction()
  }
  
  @objc func handleAppStateChange() {
      // Handle any changes when the app goes into the background
      
  }
  
  @IBOutlet weak var settingsButton: UIButton!
  
  @IBOutlet weak var playPauseButtonPlaceholderView: UIView! {
    didSet {
      applyCornerRadius(to: playPauseButtonPlaceholderView, radius: 25)
      let tapGesture = UITapGestureRecognizer(target: self, action: #selector(onClickPlayPauseButtonPlaceholderView))
      playPauseButtonPlaceholderView.addGestureRecognizer(tapGesture)
    }
  }
  
  @objc func onClickPlayPauseButtonPlaceholderView() {
    handlePlayPauseAction()
  }
  
  @IBOutlet weak var startButton: UIButton! {
    didSet {
      startButton.setImage(UIImage(named: "play"), for: .normal)
    }
  }
  
  @IBOutlet weak var microphonePlaceholderView: UIView! {
    didSet {
      applyCornerRadius(to: microphonePlaceholderView, radius: 15)
      let tapGesture = UITapGestureRecognizer(target: self, action: #selector(onClickMicrophonePlaceholderView))
      microphonePlaceholderView.addGestureRecognizer(tapGesture)
    }
  }
  
  @objc func onClickMicrophonePlaceholderView() {
    handleMicrophoneAction()
  }
  
  @IBOutlet weak var muteButton: UIButton!
  
  @IBOutlet weak var zoomInPlaceholderView: UIView! {
    didSet {
      applyCornerRadius(to: zoomInPlaceholderView, radius: 15)
      let tapGesture = UITapGestureRecognizer(target: self, action: #selector(onClickZoomInPlaceholderView))
      zoomInPlaceholderView.addGestureRecognizer(tapGesture)
    }
  }
  
  @objc func onClickZoomInPlaceholderView() {
    handleZoomInAction()
  }
  
  @IBOutlet weak var zoomOutPlaceholderView: UIView! {
    didSet {
      applyCornerRadius(to: zoomOutPlaceholderView, radius: 15)
      let tapGesture = UITapGestureRecognizer(target: self, action: #selector(onClickZoomOutPlaceholderView))
      zoomOutPlaceholderView.addGestureRecognizer(tapGesture)
    }
  }
  
  @objc func onClickZoomOutPlaceholderView() {
    handleZoomOutAction()
  }
  
  @IBOutlet weak var streamingStatusView: UIView! {
    didSet {
      applyCornerRadius(to: streamingStatusView, radius: 2)
      streamingStatusView.backgroundColor = UIColor.red
    }
  }
  
  @IBOutlet weak var leftLabel: UILabel! {
    didSet {
      leftLabel.text = "DISCONNECTED"
    }
  }
  
  @IBOutlet weak var timerPlaceholderView: UIView! {
    didSet {
      applyCornerRadius(to: timerPlaceholderView, radius: 6)
    }
  }
  
  @IBOutlet weak var rightLabel: UILabel!
  
  @IBOutlet weak var infoLabel: UILabel!
  
  @IBOutlet weak var recorderView: UIView!
  
  @IBOutlet weak var indicator: UIActivityIndicatorView!
  
  @IBOutlet weak var recordingIndicatorImageView: UIImageView!
  
  @IBOutlet weak var localSaveIndicatorButton: UIButton!
  
  @IBOutlet weak var controlPanelView: UIView! {
    didSet {
      controlPanelView.clipsToBounds = false
    }
  }
  
  @IBOutlet weak var closeControlPanelPlaceholderView: UIView! {
    didSet {
      applyCornerRadiusToLeft(view: closeControlPanelPlaceholderView)
      let tapGesture = UITapGestureRecognizer(target: self, action: #selector(closeControlPanel))
      closeControlPanelPlaceholderView.addGestureRecognizer(tapGesture)
    }
  }
  
  @IBOutlet weak var closeControlPanelButton: UIButton! {
    didSet {
      closeControlPanelButton.setTitle("", for: .normal)
    }
  }
  
  @IBOutlet weak var openControlPanelPlaceholderView: UIView! {
    didSet {
      applyCornerRadiusToLeft(view: openControlPanelPlaceholderView)
      let tapGesture = UITapGestureRecognizer(target: self, action: #selector(openControlPanel))
      openControlPanelPlaceholderView.addGestureRecognizer(tapGesture)
    }
  }
  
  @IBOutlet weak var openControlPanelButton: UIButton! {
    didSet {
      openControlPanelButton.setTitle("", for: .normal)
    }
  }
  
  /// Settings View
  @IBOutlet weak var settingsPlaceholderView: UIView! {
    didSet {
      settingsPlaceholderView.isHidden = true
    }
  }
  
  @IBOutlet weak var settingsView: UIView! {
    didSet {
      applyCornerRadius(to: settingsView, radius: 8)
    }
  }
  
  @IBOutlet weak var settingsCloseButton: UIButton! {
    didSet {
      settingsCloseButton.setTitle("", for: .normal)
    }
  }
  
  @IBOutlet weak var streamKeyTextField: UITextField!
  
  @IBOutlet weak var streamKeyClearButton: UIButton! {
    didSet {
      streamKeyClearButton.setTitle("", for: .normal)
    }
  }
  
  @IBOutlet weak var overlayURLTextField: UITextField!
  
  @IBOutlet weak var overlayURLClearButton: UIButton! {
    didSet {
      overlayURLClearButton.setTitle("", for: .normal)
    }
  }
  
  @IBOutlet weak var resolutionPickerView: UIPickerView! {
    didSet {
      setupPickerView()
    }
  }
  
  @IBOutlet weak var saveChangeButton: UIButton! {
    didSet {
      saveChangeButton.titleLabel?.font = UIFont.init(name: "AvenirNextCondensed-DemiBold", size: 20.0)
    }
  }
  
  @IBAction func onClickSettingsCloseButton(_ sender: UIButton) {
    settingsPlaceholderView.isHidden = true
  }
  
  @IBAction func onClickClearStreamKeyButton(_ sender: UIButton) {
    streamKeyTextField.text = ""
  }
  
  @IBAction func onClickClearOverlayURLButton(_ sender: UIButton) {
    overlayURLTextField.text = ""
  }
  
  @IBOutlet weak var saveChangesButton: UIButton! {
    didSet {
      applyCornerRadius(to: saveChangesButton, radius: 22)
    }
  }
  
  @IBAction func onClickSaveChangesButton(_ sender: UIButton) {
    youtubeStreamKey = streamKeyTextField.text
    overlayURL = overlayURLTextField.text
    let selectedRow = resolutionPickerView.selectedRow(inComponent: 0)
    let selectedResolution = pickerData[selectedRow]
    resolution = selectedResolution
    
    setFor(overlayURLTextField.text, key: kOverlayURL)
    setFor(streamKeyTextField.text, key: kYoutubeStreamKey)
    setFor(selectedResolution, key: kResolution)
    
    settingsPlaceholderView.isHidden = true
    
    // Set up streaming SDK post saving the updated fields
    setupStreamaxiaSDK()
  }
  
  @IBAction func onClickCloseControlPanelButton(_ sender: UIButton) {
    handleClosingControlPanel()
  }
  
  @IBAction func onClickOpenControlPanelButton(_ sender: UIButton) {
    handleOpeningControlPanel()
  }
  
  @objc func closeControlPanel() {
    handleClosingControlPanel()
  }
  
  @objc func openControlPanel() {
    handleOpeningControlPanel()
  }
  
  func handleClosingControlPanel() {
    closeControlPanelButton.isHidden = true
    closeControlPanelPlaceholderView.isHidden = true
    controlPanelView.isHidden = true
    openControlPanelPlaceholderView.isHidden = false
  }
  
  func handleOpeningControlPanel() {
    closeControlPanelButton.isHidden = false
    closeControlPanelPlaceholderView.isHidden = false
    controlPanelView.isHidden = false
    openControlPanelPlaceholderView.isHidden = true
  }
  
  /// The recorder
  fileprivate var recorder: AXRecorder!
  
  /// The stream info
  fileprivate var streamInfo: AXStreamInfo!
  
  /// The recorder settings
  fileprivate var recorderSettings: AXRecorderSettings!
  
  var isStreamingOn: Bool = false
  
  var zoomCount : Int = 1
  var isMute : Bool = false
  
  var userStoppedStreaming : Bool = false
  var timer = Timer()
  var orientationTimer = Timer()
  var state = ""
  var previousOrientation: UIInterfaceOrientation?
  var pickerData: [String] = [String]()
  
  //MARK: Button actions
  @IBAction func buttonBackClicked(_ sender: Any) {
    let alert = UIAlertController(title: "Are you sure?", message: "Do you really want to exit the streaming", preferredStyle: .alert)
    
    let cancelAction = UIAlertAction(title: "Cancel", style: .default) {(action) -> Void in
      alert.dismiss(animated: true, completion: nil)
    }
    
    let confirmAction = UIAlertAction(title: "Confirm", style: .destructive) { [weak self] (action) -> Void in
      guard let self else {
        return
      }
      
      timer.invalidate()
      invalidateOrientationTimer()
      restorePortraitOrientation()
      
      DispatchQueue.main.async {[weak self] in
        guard let self else {
          return
        }
        alert.dismiss(animated: true, completion: nil)
        self.dismiss(animated: true)
      }
    }
    
    alert.addAction(cancelAction)
    alert.addAction(confirmAction)
    
    self.present(alert, animated: true, completion: nil)
  }
  
  @IBAction func localSaveClicked(_ sender: Any) {
    var message = "Local recording path copied to clipboard!"
    if let localRecordingPath = localRecordingPath {
      UIPasteboard.general.string = localRecordingPath
    } else {
      message = "Local recording is disabled, please enable before start streaming."
    }
    
    let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
    self.present(alert, animated: true)
    
    // duration in seconds
    let duration: Double = 1
    
    DispatchQueue.main.asyncAfter(deadline: DispatchTime.now() + duration) {
      alert.dismiss(animated: true)
    }
  }
  
  @IBAction func youtubeBtnClicked(_ sender: Any) {
    var message = "Youtube streaming URL copied to clipboard!"
    if let youtubePublicUrl = youtubePublicUrl {
      UIPasteboard.general.string = youtubePublicUrl
    } else {
      message = "Sorry, couldn't get Youtube streaming URL."
    }
    
    let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
    self.present(alert, animated: true)
    
    // duration in seconds
    let duration: Double = 1
    
    DispatchQueue.main.asyncAfter(deadline: DispatchTime.now() + duration) {
      alert.dismiss(animated: true)
    }
  }
  
  
  @IBAction func SettingsClicked(_ sender: Any) {
    handleSettingsAction()
  }
  
  func handleSettingsAction() {
    if(isStreamingOn) {
      showAlert(self, message: "Please stop streaming to change settings", title: "", buttonTitle: "Ok")
      return
    }
    
    streamKeyTextField.text = youtubeStreamKey
    overlayURLTextField.text = overlayURL
    if let resolution, let index = pickerData.firstIndex(of: resolution) {
      resolutionPickerView.selectRow(index, inComponent: 0, animated: true)
    }
    settingsPlaceholderView.isHidden = false
  }
  
  @IBAction func changeMute(_ sender: Any) {
    handleMicrophoneAction()
  }
  
  func handleMicrophoneAction() {
    if (self.recorder == nil) {
      return
    }
    
    if !self.isMute {
      recorder.change(AXRecordingMode.videoOnly) { (completed, error) in
        if completed {
          self.isMute = true
          if #available(iOS 13.0, *) {
            self.muteButton.setImage(UIImage(named: "microphone-off"), for: .normal)
          } else {
            // Fallback on earlier versions
          }
        }
      }
    } else {
      recorder.change(AXRecordingMode.audioAndVideo) { (completed, error) in
        if completed {
          self.isMute = false
          if #available(iOS 13.0, *) {
            self.muteButton.setImage(UIImage(named: "microphone-on"), for: .normal)
          } else {
            // Fallback on earlier versions
          }
        }
      }
    }
  }
  
  @IBAction func zoomIn(_ button: UIButton) {
    handleZoomInAction()
  }
  
  func handleZoomInAction() {
    // Get zoom range
    let range = self.recorder.getZoomRange
    if (zoomCount < range().length)
    {
      zoomCount = zoomCount + 1
    }
    recorder.setZoom(CGFloat(zoomCount), error: nil)
  }
  
  @IBAction func zoomOut(_ button: UIButton) {
    handleZoomOutAction()
  }
  
  func handleZoomOutAction() {
    if (zoomCount > 1) {
      zoomCount = zoomCount - 1
    }
    else{
      zoomCount = 1
    }
    
    recorder.setZoom(CGFloat(zoomCount), error: nil)
  }
  
  @IBAction func startButtonPressed(_ button: UIButton) {
    handlePlayPauseAction()
  }
  
  func handlePlayPauseAction() {
    print("*** DEMO *** Recorder button pressed.")
    indicator.isHidden = false
    if (self.recorder == nil) {
      print("*** DEMO *** The recorder was not properly initialized.")
      return
    }
    
    if (startButton.tag == self.kStartButtonTag) {
      startStreaming()
      self.userStoppedStreaming = false
      startButton.setImage(UIImage(named: "pause"), for: .normal)
    } else if (startButton.tag == self.kStopButtonTag) {
      stopStreaming()
      exitRecording() // It will stop the local recording too
      self.userStoppedStreaming = true
      startButton.setImage(UIImage(named: "play"), for: .normal)
    }
  }
  
  // MARK: - View Lifecycle
  
  override func viewDidLoad() {
    super.viewDidLoad()
    self.timer = Timer.scheduledTimer(withTimeInterval: 10, repeats: true, block: { [weak self] _ in
      guard let self else {
        return
      }
      self.autoRestart()
    })

    setupOrientationTimer()
  }

  
  override func viewWillAppear(_ animated: Bool) {
    self.navigationController?.setNavigationBarHidden(true, animated: true) // No nav bar added, so not needed
    self.setupUI()
    self.setupStreamaxiaSDK()
  }
  
  override func viewWillDisappear(_ animated: Bool) {
    super.viewWillDisappear(animated)
    exitRecording()
  }
  
  override func viewDidDisappear(_ animated: Bool) {
    super.viewDidDisappear(animated)
    restorePortraitOrientation()
  }
  
  func exitRecording() {
    if self.recorder != nil && self.recorder.isActive {
      if localRecordingPath != "" {
          self.recorder?.stopRecording(completion: { success, error, url in
            print("*** DEMO *** The stream local recording stopped with success: %@", success ? "YES" : "NO")
          })
      }
      DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) { [weak self] in
        guard let self else { return }
        self.recordingIndicatorImageView.isHidden = true
        self.recorder?.stopStreaming()
      }
    }
  }
  
  func startStreaming() {
    print("*** DEMO *** START button pressed.")
    
    self.checkOrientation()
    
    self.recorder.startStreaming(completion: { [weak self] (success, error) in
      guard let self else { return }
      print("*** DEMO *** The stream started with success: %@", success ? "YES" : "NO")
      
      if (success) {
        DispatchQueue.main.async { [weak self] in
          guard let self else { return }
          self.startButton.tag = self.kStopButtonTag
          self.isStreamingOn = true
          self.indicator.isHidden = true
          self.recordingIndicatorImageView.isHidden = false
          
          if self.localRecordingPath != "" {
              self.recorder.startRecording(completion: { (success, error) in
                print("*** DEMO *** The stream local recording started with success: %@", success ? "YES" : "NO")
                if (!success) {
                  print("*** DEMO *** Error local Recording: %@", error ?? "")
                }
              })
          }
        }
        
        DispatchQueue.main.asyncAfter(deadline: .now() + 5.0) { [weak self] in
          guard let self else {
            return
          }
          self.takeSnapshot()
        }
      } else {
        print("*** DEMO *** Error: %@", error ?? "")
        self.indicator.isHidden = true
        startButton.setImage(UIImage(named: "play"), for: .normal)
        showAlert(self, message: "Please check your settings", title: "Streaming failed", buttonTitle: "Ok")
      }
    })
  }
  
  func stopStreaming() {
    print("*** DEMO *** STOP button pressed.")
    
    self.startButton.tag = self.kStartButtonTag
    self.recordingIndicatorImageView.isHidden = true
    self.indicator.isHidden = true
    isStreamingOn = false
    self.updateLabel(time: 0.0)
  }
  
  func setupOrientationTimer() {
    self.orientationTimer = Timer.scheduledTimer(withTimeInterval: 2, repeats: true, block: { [weak self] _ in
      guard let self else {
        return
      }
      self.setOrientationToLandscapeRight()
    })
  }
  
  func invalidateOrientationTimer() {
    orientationTimer.invalidate()
  }
  
  func setOrientationToLandscapeRight() {
    if !DeviceOrientation.shared.isLandscape {
      print("setOrientationToLandscapeRight")
      DeviceOrientation.shared.set(orientation: .landscapeRight)
    }
  }
  
  func restorePortraitOrientation() {
    DeviceOrientation.shared.set(orientation: .portrait)
  }
  
  func autoRestart() {
    if(self.state == "DISCONNECTED") {
      if(!self.userStoppedStreaming) {
        self.startStreaming()
      }
    }
  }
  
  override var shouldAutorotate: Bool {
    return false
  }
  
  override var supportedInterfaceOrientations: UIInterfaceOrientationMask {
    return .landscapeRight
  }
  
  override public var preferredInterfaceOrientationForPresentation: UIInterfaceOrientation {
    return .landscapeRight
  }
}


// MARK: - Private methods -

fileprivate extension StreamViewController {
  func takeSnapshot() {
    recorder.takeSnapshot { (image, error) in
      if let image = image {
        print("Took a snapshot with:\(image.size)")
      }
    }
  }
  
  func defaultStreamInfo() -> AXStreamInfo {
    let info = AXStreamInfo.init()
    info.useSecureConnection = false
    if let streamURL = streamURL {
      info.serverAddress = streamURL // "a.rtmp.youtube.com"
    }
    if let applicationName = applicationName {
      info.applicationName = applicationName // "live2"
    }
    if let youtubeStreamKey = youtubeStreamKey {
      info.streamName = youtubeStreamKey
    }
    
    info.username = ""
    info.password = ""
    
    return info
  }
  
  func defaultRecorderSettings() -> AXRecorderSettings {
    let utils = AXUtils.init()
    let settings = AXRecorderSettings.init()
    
    
    if let resolution = resolution {
      switch resolution {
      case "192 * 144":
        settings.videoFrameResolution = .standard144p
      case "320 * 240":
        settings.videoFrameResolution = .standard240p
      case "426 * 240":
        settings.videoFrameResolution = .standardWide240p
      case "352 * 288":
        settings.videoFrameResolution = .standard288p
      case "480 * 360":
        settings.videoFrameResolution = .standard360p
      case "640 * 360":
        settings.videoFrameResolution = .standardWide360p
      case "640 * 480":
        settings.videoFrameResolution = .standard480p
      case "854 * 480":
        settings.videoFrameResolution = .standardWide480p
      case "960 * 540":
        settings.videoFrameResolution = .standard540p
      case "1280 * 720":
        settings.videoFrameResolution = .standard720p
      case "1920 * 1080":
        settings.videoFrameResolution = .standard1080p
      case "2560 * 1440":
        settings.videoFrameResolution = .standard1440p
      case "3840 * 2160":
        settings.videoFrameResolution = .standard2160p
      case "7680 * 4032":
        settings.videoFrameResolution = .standard4320p
      case "Standard144p":
        settings.videoFrameResolution = .size192x144
      case "Standard240p":
        settings.videoFrameResolution = .size320x240
      case "Standard288p":
        settings.videoFrameResolution = .size352x288
      case "Standard540p":
        settings.videoFrameResolution = .size960x540
      case "Standard480p":
        settings.videoFrameResolution = .size640x480
      case "Standard720p":
        settings.videoFrameResolution = .size1280x720
      case "Standard1080p":
        settings.videoFrameResolution = .size1920x1080
        
      default:
        settings.videoFrameResolution = .size1280x720
      }
    }
    else{
      settings.videoFrameResolution = .size1280x720
    }
    
    settings.videoBitrate = utils.bitrate(for: settings.videoFrameResolution)
    settings.keyFrameInterval = Int(0.5 * Double(settings.frameRate))
    settings.exportLocalVideoToAssetLibrary = true
    
    return settings
  }
  
  
  func setupStreamaxiaSDK() {
    let sdk = AXStreamaxiaSDK.sharedInstance()!
    
    //  NOTE: the .config and .key must be added to the project, with the name unchanged
    sdk.setupSDK(completion: { [weak self] (success, error) in
      guard let self else {
        return
      }
      print("*** Streamaxia SDK *** Setup was completed with success: %@ \n*** error: %@", success ? "YES" : "NO", error ?? "")
      
      // Printing StreamaxiaSDK status
      sdk.debugPrintStatus()
      
      if (success) {
        DispatchQueue.main.async { [weak self] in
          guard let self else {
            return
          }
          self.setupStreaming()
        }
      }
    })
    
    // Alternatively, a custom bundle can be used to load the certificate:
//    let bundleURL = Bundle.main.url(forResource: "demo-certificate", withExtension: "bundle")
//    let bundle = Bundle.init(url: bundleURL!)
//    
//    sdk.setupSDK(with: bundle!.bundleURL) { (success, error) in
//      sdk.debugPrintStatus()
//      
//      if (success) {
//        DispatchQueue.main.async {
//          self.setupStreaming()
//        }
//      }
//    }
  }
  
  func setupStreaming() {
    self.streamInfo = self.defaultStreamInfo()
    self.recorderSettings = self.defaultRecorderSettings()
    
    DispatchQueue.main.async { [weak self] in
      guard let self else {
        return
      }
      
      if let recorder = AXRecorder.init(streamInfo: self.streamInfo, settings: self.recorderSettings) {
        recorder.recorderDelegate = self
        recorder.setup(with: self.recorderView)
        recorder.prepareToRecord()
        
        var error: AXError?
        
        // Enable adaptive bitrate
        // Video quality will be adjusted based on available network and hardware resources
        recorder.activateFeatureAdaptiveBitRateWithError(&error)
        
        
        if error != nil {
          print("*** ERROR activating feature adaptive bitrate: \(String(describing: error!.message))")
          error = nil
        }
        
        // Enable local save
        // The broadcast will be saved to the users camera roll when finished
        // recorder.activateFeatureSaveLocallyWithError(&error)
        // if error != nil {
        //    print("*** ERROR activating feature save locally: \(String(describing: error!.message))")
        // }
        
        // Enable tap to focus
        // The focus and exposure will be adjusted based on your selection
        recorder.activateFeatureTapToFocus { (success, error) in
          guard success else {
            print("*** ERROR activating feature tap to focus: \(String(describing: error!.message))")
            return
          }
        }
        
        if let overlayURL = overlayURL {
          print("*** Demo **** Overlay URL added with: \(overlayURL)")
          recorder.overlayUrl = overlayURL
        }
        
        recorder.overlayRefreshRate = 1.0
        //           recorder.overlayResolution = CGSize(width: 1080, height: 720)
        self.recorder = recorder
      }
      // Printing some debug info about the initialiation settings
      let debugRecorderSettings = AXDebug.init().string(from: self.recorderSettings)
      let debugStreamInfo = AXDebug.init().string(from: self.streamInfo)
      
      print("*** DEMO **** Did set up the recorder with the following settings:\n%@\n%@", debugRecorderSettings!, debugStreamInfo!)
    }
  }
  
  func updateLabel(time: TimeInterval) {
    let t = Int(time)
    let s = t % 60
    let m = (t / 60) % 60
    let h = t / 3600
    
    let text = String.init(format: "T: %.2ld:%.2ld:%.2ld", Int(h), Int(m), Int(s))
    
    DispatchQueue.main.async {
      self.rightLabel.text = text
    }
  }
  
  func checkOrientation() {
    let currentOrientation: UIInterfaceOrientation = UIApplication.shared.statusBarOrientation
    var error: AXError? = nil
    if currentOrientation == .portrait {
      recorder.changeResolutionInversion(true, withError: &error)
    } else if currentOrientation != .portraitUpsideDown {
      recorder.changeResolutionInversion(false, withError: &error)
    }
    if error != nil {
      // Handle error
    }
  }
}

// MARK: - AXRecorderDelegate -

extension StreamViewController: AXRecorderDelegate {
  func recorder(_ recorder: AXRecorder!, didChange state: AXRecorderState) {
    print("*** DEMO *** Recorder State Changed to: \(state)")
    
    var string = "N/A"
    
    switch state {
    case .stopped:
      string = "DISCONNECTED"
      self.streamingStatusView.backgroundColor = UIColor.red
      self.stopStreaming()
    case .recording:
      string = "CONNECTED"
      self.streamingStatusView.backgroundColor = UIColor.green
    case .starting, .stopping, .collectingExtraData, .processingExtraData:
      string = "CONNECTING"
      self.streamingStatusView.backgroundColor = UIColor.yellow
    default:
      string = "CONNECTING"
      self.streamingStatusView.backgroundColor = UIColor.yellow
    }
    
    self.state = string
    DispatchQueue.main.async { [weak self] in
      guard let self else {
        return
      }
      self.leftLabel.text = string
    }
  }
  
  func recorder(_ recorder: AXRecorder!, didUpdateStreamTime deltaTime: TimeInterval) {
    // Show the recording time in the right label
    DispatchQueue.main.async { [weak self] in
      guard let self else {
        return
      }
      self.updateLabel(time: deltaTime)
    }
  }
  
  func recorder(_ recorder: AXRecorder!, didChange status: AXNetworkStatus) {
    print("*** DEMO *** did change network status: \(status)")
    
    var string = "Unknown network status"
    
    switch status {
    case .notReachable:
      string = "Lost internet connection"
      DispatchQueue.main.async {
        //                showAlert(self, message: string, title: "", buttonTitle: "Ok")
      }
    case .reachableViaWiFi:
      string = "Internet is reachable on wifi"
      DispatchQueue.main.async {
        // showAlert(self, message: string, title: "", buttonTitle: "Ok")
      }
    case .reachableViaWWAN:
      string = "Internet is reachabale on Cellular"
      DispatchQueue.main.async {
        // showAlert(self, message: string, title: "", buttonTitle: "Ok")
      }
    @unknown default:
      string = "Internet is reachabale on Cellular"
      DispatchQueue.main.async {
        // showAlert(self, message: string, title: "", buttonTitle: "Ok")
      }
    }
    
    DispatchQueue.main.async { [weak self] in
      guard let self else {
        return
      }
      self.infoLabel.text = string
    }
  }
  
  func recorder(_ recorder: AXRecorder!, didReceive info: AXInfo!) {
    print("*** DEMO *** did receive info: %@", info as Any)
  }
  
  func recorder(_ recorder: AXRecorder!, didReceive warning: AXWarning!) {
    print("*** DEMO *** did receive warning: %@", warning!)
  }
  
  func recorder(_ recorder: AXRecorder!, didReceiveError error: AXError!) {
    print("*** DEMO *** did receive error: %@", error!)
  }
  
  func recorder(_ recorder: AXRecorder!, didUpdateBitrate bitrate: UInt) {
    //print("*** DEMO *** streaming bitrate \(bitrate)")
  }
}

// MARK: - UI Setup -

fileprivate extension StreamViewController {
  
  private func infoFont() -> UIFont? {
    return UIFont.init(name: "AvenirNextCondensed-UltraLight", size: 14.0)
  }
  
  private func labelFont() -> UIFont? {
    return UIFont.init(name: "AvenirNextCondensed-Regular", size: 16.0)
  }
  
  private func buttonFont() -> UIFont? {
    return UIFont.init(name: "AvenirNextCondensed-Medium", size: 20.0)
  }
  
  func setupUI() {
    self.setupSettingsViewTextFieldDelegates()
    self.setupLeftLabel()
    self.setupRightLabel()
    self.setupInfoLabel()
  }
  
  func setupPickerView() {
    pickerData = kResolutionsList
    resolutionPickerView.dataSource = self
    resolutionPickerView.delegate = self
  }
  
  private func setupLeftLabel() {
    let label = self.leftLabel!
    
    label.text = "DISCONNECTED"
    label.textColor = UIColor.white
    streamingStatusView.backgroundColor = UIColor.red
  }
  
  private func setupRightLabel() {
    let label = self.rightLabel!
    
    label.font = self.labelFont()
    label.text = "T: 00:00:00"
    label.textColor = UIColor.white
  }
  
  private func setupInfoLabel() {
    let label = self.infoLabel!
    
    label.font = self.infoFont()
    label.backgroundColor = UIColor.black.withAlphaComponent(0.4)
    label.text = ""
    label.textColor = UIColor.white
  }
}

extension StreamViewController: UITextFieldDelegate {
  func setupSettingsViewTextFieldDelegates() {
    streamKeyTextField.delegate = self
    overlayURLTextField.delegate = self
  }
  
  func textFieldShouldReturn(_ textField: UITextField) -> Bool {
    self.view.endEditing(true)
  }
}

extension StreamViewController: UIPickerViewDataSource, UIPickerViewDelegate {
  func numberOfComponents(in pickerView: UIPickerView) -> Int {
    return 1
  }
  
  func pickerView(_ pickerView: UIPickerView, numberOfRowsInComponent component: Int) -> Int {
    return pickerData.count
  }
  
  func pickerView(_ pickerView: UIPickerView, viewForRow row: Int, forComponent component: Int, reusing view: UIView?) -> UIView {
    let label = UILabel()
    label.text = pickerData[row]
    label.textColor = UIColor.black
    label.font = UIFont(name: "AvenirNextCondensed-Regular", size: 16.0)
    label.textAlignment = .center
    
    return label
  }
}
