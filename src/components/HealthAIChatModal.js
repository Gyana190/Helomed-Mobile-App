import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Image,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';

const HEALTH_AI_URL = 'https://healthai.clinohealthinnovation.com/';
const LAUNCHER_SIZE = 74;
const LAUNCHER_MARGIN = 5;
const LAUNCHER_TOP_PADDING = 8;
const LAUNCHER_BOTTOM_PADDING = 20;
const LAUNCHER_DEFAULT_BOTTOM_GAP = 90;
const MODAL_TOP_MARGIN = 24;
const MODAL_SIDE_MARGIN = 12;
const MODAL_BOTTOM_MARGIN = 78;

const clamp = (value, min, max) => {
  return Math.min(Math.max(value, min), max);
};

const HealthAIChatModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isFrameLoaded, setIsFrameLoaded] = useState(false);
  const [botAssetKey, setBotAssetKey] = useState('primary');
  const { width, height } = useWindowDimensions();
  const launcherPosition = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const currentPositionRef = useRef({ x: 0, y: 0 });
  const dragStartRef = useRef({ x: 0, y: 0 });
  const hasInitializedPositionRef = useRef(false);
  const movedDuringGestureRef = useRef(false);

  const botAssetSource = useMemo(() => {
    if (botAssetKey === 'primary') {
      return require('../assets/Airobort.gif');
    }

    if (botAssetKey === 'secondary') {
      return require('../assets/Airobort.gif');
    }

    return null;
  }, [botAssetKey]);

  const launcherBounds = useMemo(() => {
    return {
      minX: LAUNCHER_MARGIN,
      maxX: Math.max(LAUNCHER_MARGIN, width - LAUNCHER_SIZE - LAUNCHER_MARGIN),
      minY: LAUNCHER_TOP_PADDING,
      maxY: Math.max(LAUNCHER_TOP_PADDING, height - LAUNCHER_SIZE - LAUNCHER_BOTTOM_PADDING),
    };
  }, [height, width]);

  const panelSize = useMemo(() => {
    const modalWidth = Math.min(390, width - MODAL_SIDE_MARGIN * 2);
    const byAspectRatio = modalWidth * (16 / 9);
    const maxHeightByViewport = Math.max(
      1,
      height - MODAL_TOP_MARGIN - MODAL_BOTTOM_MARGIN
    );

    return {
      width: modalWidth,
      height: Math.min(byAspectRatio, maxHeightByViewport),
    };
  }, [width, height]);

  useEffect(() => {
    if (!isOpen) {
      setIsFrameLoaded(false);
    }
  }, [isOpen]);

  useEffect(() => {
    const preferredStart = {
      x: launcherBounds.maxX,
      y: clamp(
        height - LAUNCHER_SIZE - LAUNCHER_DEFAULT_BOTTOM_GAP,
        launcherBounds.minY,
        launcherBounds.maxY
      ),
    };

    if (!hasInitializedPositionRef.current) {
      launcherPosition.setValue(preferredStart);
      currentPositionRef.current = preferredStart;
      hasInitializedPositionRef.current = true;
      return;
    }

    const clampedPosition = {
      x: clamp(currentPositionRef.current.x, launcherBounds.minX, launcherBounds.maxX),
      y: clamp(currentPositionRef.current.y, launcherBounds.minY, launcherBounds.maxY),
    };

    launcherPosition.setValue(clampedPosition);
    currentPositionRef.current = clampedPosition;
  }, [launcherBounds, launcherPosition]);

  const handleBotAssetError = () => {
    if (botAssetKey === 'primary') {
      setBotAssetKey('secondary');
      return;
    }

    setBotAssetKey('fallback');
  };

  const launcherPanResponder = useMemo(() => {
    const updateCurrentPosition = () => {
      launcherPosition.stopAnimation(value => {
        const clampedPosition = {
          x: clamp(value.x, launcherBounds.minX, launcherBounds.maxX),
          y: clamp(value.y, launcherBounds.minY, launcherBounds.maxY),
        };

        const middleX = (launcherBounds.minX + launcherBounds.maxX) / 2;
        const snappedX = clampedPosition.x < middleX
          ? launcherBounds.minX
          : launcherBounds.maxX;

        const snappedPosition = {
          x: snappedX,
          y: clampedPosition.y,
        };

        Animated.spring(launcherPosition, {
          toValue: snappedPosition,
          useNativeDriver: false,
          bounciness: 0,
          speed: 50,
        }).start();

        currentPositionRef.current = snappedPosition;
      });

      setTimeout(() => {
        movedDuringGestureRef.current = false;
      }, 100);
    };

    return PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 2 || Math.abs(gestureState.dy) > 2;
      },
      onPanResponderGrant: () => {
        movedDuringGestureRef.current = false;
        launcherPosition.stopAnimation(value => {
          dragStartRef.current = { x: value.x, y: value.y };
          currentPositionRef.current = { x: value.x, y: value.y };
        });
      },
      onPanResponderMove: (_, gestureState) => {
        const nextX = clamp(
          dragStartRef.current.x + gestureState.dx,
          launcherBounds.minX,
          launcherBounds.maxX
        );
        const nextY = clamp(
          dragStartRef.current.y + gestureState.dy,
          launcherBounds.minY,
          launcherBounds.maxY
        );

        movedDuringGestureRef.current =
          Math.abs(gestureState.dx) > 3 || Math.abs(gestureState.dy) > 3;

        launcherPosition.setValue({ x: nextX, y: nextY });
      },
      onPanResponderRelease: updateCurrentPosition,
      onPanResponderTerminate: updateCurrentPosition,
    });
  }, [launcherBounds, launcherPosition]);

  return (
    <>
      <Animated.View
        style={[styles.launcher, launcherPosition.getLayout()]}
        collapsable={false}
        {...launcherPanResponder.panHandlers}
      >
        <TouchableOpacity
          activeOpacity={0.9}
          style={styles.launcherTouch}
          onPress={() => {
            if (!movedDuringGestureRef.current) {
              setIsOpen(true);
            }
          }}
          accessibilityRole="button"
          accessibilityLabel="Open HealthAI assistant"
        >
          {botAssetSource ? (
            <Image
              source={botAssetSource}
              style={styles.launcherGif}
              resizeMode="contain"
              onError={handleBotAssetError}
            />
          ) : (
            <Text style={styles.launcherFallbackText}>AI</Text>
          )}
        </TouchableOpacity>
      </Animated.View>

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setIsOpen(false)}
      >
        <View style={styles.modalRoot}>
          <Pressable style={styles.modalBackdrop} onPress={() => setIsOpen(false)} />

          <View style={[styles.modalPanel, panelSize]}>
            <View style={styles.modalTopbar}>
              <View style={styles.modalBrandWrap}>
                <Image
                  source={botAssetSource || require('../assets/AIAssist.gif')}
                  style={styles.modalBrandGif}
                  resizeMode="contain"
                  onError={handleBotAssetError}
                />
                <Text style={styles.modalTitle}>HealthAI Assistant</Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.closeButton}
                onPress={() => setIsOpen(false)}
                accessibilityRole="button"
                accessibilityLabel="Close HealthAI assistant"
              >
                <Image
                  source={require('../assets/close.png')}
                  style={styles.closeIcon}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            </View>

            <View style={styles.frameShell}>
              {!isFrameLoaded && (
                <View style={styles.loadingWrapper}>
                  <ActivityIndicator size="large" color="#F8FAFC" />
                  <Text style={styles.loadingText}>Loading HealthAI...</Text>
                </View>
              )}

              <WebView
                source={{ uri: HEALTH_AI_URL }}
                style={styles.webView}
                javaScriptEnabled
                domStorageEnabled
                allowsInlineMediaPlayback
                mediaPlaybackRequiresUserAction={false}
                setSupportMultipleWindows={false}
                onLoadEnd={() => setIsFrameLoaded(true)}
              />
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default HealthAIChatModal;

const styles = StyleSheet.create({
  launcher: {
    position: 'absolute',
    zIndex: 1090,
    elevation: 1090,
    ...(Platform.OS === 'android' ? { renderToHardwareTextureAndroid: true } : {}),
  },
  launcherTouch: {
    width: LAUNCHER_SIZE,
    height: LAUNCHER_SIZE,
    borderRadius: LAUNCHER_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    // backgroundColor: '#0f5f77',
  },
  launcherGif: {
    width: LAUNCHER_SIZE,
    height: LAUNCHER_SIZE,
  },
  launcherFallbackText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
  modalRoot: {
    flex: 1,
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(2, 6, 23, 0.72)',
  },
  modalPanel: {
    marginTop: MODAL_TOP_MARGIN,
    marginRight: MODAL_SIDE_MARGIN,
    marginBottom: MODAL_BOTTOM_MARGIN,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: '#0B1220',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.18)',
    shadowColor: '#020617',
    shadowOffset: { width: 0, height: 24 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 10,
  },
  modalTopbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(148, 163, 184, 0.2)',
    backgroundColor: 'rgba(30, 41, 59, 0.62)',
  },
  modalBrandWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  modalBrandGif: {
    width: 30,
    height: 30,
    marginRight: 8,
  },
  modalTitle: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '700',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.24)',
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeIcon: {
    width: 14,
    height: 14,
    tintColor: '#E2E8F0',
  },
  frameShell: {
    flex: 1,
    backgroundColor: '#050B18',
  },
  loadingWrapper: {
    ...StyleSheet.absoluteFill,
    zIndex: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F172A',
  },
  loadingText: {
    marginTop: 10,
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '600',
  },
  webView: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
});
