import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  StyleSheet,
  Dimensions,
  SafeAreaView,
} from 'react-native';

interface InterceptOverlayProps {
  visible: boolean;
  quote: { text: string; author: string };
  summary: string;
  onDismiss: () => void;
}

export const InterceptOverlay: React.FC<InterceptOverlayProps> = ({
  visible,
  quote,
  summary,
  onDismiss,
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [displayedQuote, setDisplayedQuote] = useState('');
  const [showDismiss, setShowDismiss] = useState(false);
  const typewriterRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (visible) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: false,
      }).start();
      startTypewriter(quote.text);
    } else {
      setDisplayedQuote('');
      setShowDismiss(false);
    }
    return () => {
      if (typewriterRef.current) {
        clearInterval(typewriterRef.current);
        typewriterRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, quote.text]);

  const startTypewriter = (text: string) => {
    let i = 0;
    setDisplayedQuote('');
    setShowDismiss(false);

    if (typewriterRef.current) {
      clearInterval(typewriterRef.current);
    }

    typewriterRef.current = setInterval(() => {
      if (i < text.length) {
        const char = text.charAt(i);
        setDisplayedQuote((prev) => prev + char);
        i++;
      } else {
        if (typewriterRef.current) {
          clearInterval(typewriterRef.current);
          typewriterRef.current = null;
        }
        setTimeout(() => setShowDismiss(true), 500);
      }
    }, 50);
  };

  const handleDismiss = () => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: false,
    }).start(() => {
      onDismiss();
    });
  };

  if (!visible) return null;

  const { width, height } = Dimensions.get('window');

  return (
    <Animated.View
      style={[styles.overlay, { width, height, opacity: fadeAnim }]}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text style={styles.warningIcon}>⚠️</Text>
          <Text style={styles.warningText}>检测到负面内容</Text>
          <Text style={styles.summaryText}>{summary}</Text>

          <View style={styles.divider} />

          <Text style={styles.quoteText}>
            &ldquo;{displayedQuote}&rdquo;
          </Text>
          {displayedQuote.length === quote.text.length && (
            <Text style={styles.authorText}>—— {quote.author}</Text>
          )}

          {showDismiss && (
            <TouchableOpacity
              style={styles.dismissButton}
              onPress={handleDismiss}
              accessibilityLabel="我明白了"
              accessibilityRole="button"
            >
              <Text style={styles.dismissText}>我明白了</Text>
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>
    </Animated.View>
  );
};

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const MAX_CONTAINER_WIDTH = Math.min(SCREEN_WIDTH - 40, 400);

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 999,
    elevation: 999,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
  },
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
    maxWidth: MAX_CONTAINER_WIDTH,
    alignSelf: 'center',
  },
  warningIcon: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: 12,
  },
  warningText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF6B6B',
    textAlign: 'center',
    marginBottom: 10,
  },
  summaryText: {
    fontSize: 14,
    color: '#CCCCCC',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  divider: {
    height: 1,
    backgroundColor: '#444444',
    marginVertical: 20,
    width: '60%',
    alignSelf: 'center',
  },
  quoteText: {
    fontSize: 18,
    color: '#FFFFFF',
    fontStyle: 'italic',
    lineHeight: 28,
    textAlign: 'center',
  },
  authorText: {
    fontSize: 14,
    color: '#AAAAAA',
    marginTop: 10,
    textAlign: 'center',
  },
  dismissButton: {
    backgroundColor: '#4ECDC4',
    borderRadius: 25,
    paddingVertical: 14,
    paddingHorizontal: 40,
    marginTop: 30,
    alignSelf: 'center',
  },
  dismissText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default InterceptOverlay;
