import React, { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { usePlayer } from '../hooks/usePlayer';

function buildHtml(videoId: string) {
  return `<!doctype html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      html, body { margin:0; padding:0; background:#000; }
      #player { width:1px; height:1px; opacity:0; }
    </style>
  </head>
  <body>
    <div id="player"></div>
    <script>
      var tag = document.createElement('script');
      tag.src = "https://www.youtube.com/iframe_api";
      var firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

      var player;
      function post(msg) {
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify(msg));
        }
      }
      function onYouTubeIframeAPIReady() {
        player = new YT.Player('player', {
          width: '1',
          height: '1',
          videoId: '${videoId}',
          playerVars: {
            autoplay: 1,
            controls: 0,
            playsinline: 1,
            fs: 0,
            rel: 0,
            modestbranding: 1
          },
          events: {
            onReady: function() {
              player.playVideo();
              post({ type: 'ready' });
            },
            onStateChange: function(e) {
              post({ type: 'state', state: e.data });
            }
          }
        });
      }

      function handleMessage(data) {
        var msg;
        try { msg = JSON.parse(data); } catch (e) { return; }
        if (!player || !msg || !msg.type) return;
        if (msg.type === 'play') player.playVideo();
        if (msg.type === 'pause') player.pauseVideo();
        if (msg.type === 'stop') player.stopVideo();
        if (msg.type === 'load' && msg.id) player.loadVideoById(msg.id);
      }

      document.addEventListener('message', function(e){ handleMessage(e.data); });
      window.addEventListener('message', function(e){ handleMessage(e.data); });
    </script>
  </body>
</html>`;
}

export default function YouTubeAudioPlayer() {
  const { youtubeVideoId, youtubeShouldPlay, onYouTubeStateChange } = usePlayer();
  const webRef = useRef<WebView>(null);

  const html = useMemo(() => {
    if (!youtubeVideoId) return null;
    return buildHtml(youtubeVideoId);
  }, [youtubeVideoId]);

  useEffect(() => {
    if (!youtubeVideoId) return;
    webRef.current?.postMessage(JSON.stringify({ type: 'load', id: youtubeVideoId }));
  }, [youtubeVideoId]);

  useEffect(() => {
    if (!youtubeVideoId) return;
    webRef.current?.postMessage(JSON.stringify({ type: youtubeShouldPlay ? 'play' : 'pause' }));
  }, [youtubeShouldPlay, youtubeVideoId]);

  if (!youtubeVideoId || !html) return null;

  return (
    <View style={styles.wrap} pointerEvents="none">
      <WebView
        ref={webRef}
        source={{ html }}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        onMessage={(e) => {
          try {
            const msg = JSON.parse(e.nativeEvent.data);
            if (msg?.type === 'state') onYouTubeStateChange(msg.state);
            if (msg?.type === 'ready') onYouTubeStateChange('ready');
          } catch (_) {}
        }}
        onError={() => onYouTubeStateChange('ready')}
        style={styles.web}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
  web: {
    width: 1,
    height: 1,
    opacity: 0,
  },
});
