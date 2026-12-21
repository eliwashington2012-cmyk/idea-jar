import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import * as Haptics from 'expo-haptics';
import { DeviceMotion } from 'expo-sensors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import html from './src/html';

// react-native-webview's class typings don't line up with React 19's yet.
const WV = WebView as unknown as React.ComponentType<any>;

const KEY = 'ideajar.v1';

export default function App() {
  const web = useRef<WebView>(null);
  const [saved, setSaved] = useState<string | null | undefined>(undefined);

  // Load saved ideas before showing the jar.
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => setSaved(v))
      .catch(() => setSaved(null));
  }, []);

  // Feed the phone's tilt and shakes into the jar.
  useEffect(() => {
    let sub: { remove: () => void } | undefined;
    let alive = true;
    (async () => {
      if (!(await DeviceMotion.isAvailableAsync())) return;
      const perm = await DeviceMotion.requestPermissionsAsync();
      if (!alive || !perm.granted) return;
      DeviceMotion.setUpdateInterval(33);
      sub = DeviceMotion.addListener((m) => {
        const r = m.rotation;
        if (!r) return;
        // Expo reports radians; the jar expects degrees like the web API.
        const toDeg = (v: number) => (Math.abs(v) <= 2 * Math.PI ? (v * 180) / Math.PI : v);
        let js = `window.__nativeTilt&&window.__nativeTilt(${toDeg(r.beta)},${toDeg(r.gamma)});`;
        const a = m.acceleration;
        if (a && Math.hypot(a.x, a.y) > 12) js += `window.__nativeShake&&window.__nativeShake(${a.x},${a.y});`;
        web.current?.injectJavaScript(js + 'true;');
      });
    })();
    return () => {
      alive = false;
      sub?.remove();
    };
  }, []);

  const onMessage = (e: WebViewMessageEvent) => {
    let msg: any;
    try {
      msg = JSON.parse(e.nativeEvent.data);
    } catch {
      return;
    }
    if (msg.type === 'buzz') {
      Haptics.impactAsync(msg.s === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    } else if (msg.type === 'save') {
      AsyncStorage.setItem(KEY, JSON.stringify(msg.data)).catch(() => {});
    }
  };

  if (saved === undefined) return <View style={styles.root} />;

  const boot = `window.__IDEAJAR_DATA=${saved ? saved.replace(/</g, '\\u003c') : 'null'};true;`;

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <WV
        ref={web}
        originWhitelist={['*']}
        source={{ html, baseUrl: 'https://ideajar.app/' }}
        injectedJavaScriptBeforeContentLoaded={boot}
        onMessage={onMessage}
        style={styles.web}
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        setSupportMultipleWindows={false}
        textZoom={100}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f6f1fa' },
  web: { flex: 1, backgroundColor: 'transparent' },
});
