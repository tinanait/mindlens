import React, { useState, useEffect } from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppProvider, useAppContext } from './src/context/AppContext';
import AppNavigator from './src/navigation/AppNavigator';
import { InterceptOverlay } from './src/components/InterceptOverlay';
import PrivacyScreen from './src/screens/PrivacyScreen';

const PRIVACY_ACCEPTED_KEY = '@teen_guardian/privacy_accepted';

const AppInner: React.FC = () => {
  const { state, dismissInterception } = useAppContext();
  const { interceptionVisible, interceptionQuote, interceptionSummary } = state;

  return (
    <SafeAreaView style={styles.container}>
      <AppNavigator />
      <InterceptOverlay
        visible={interceptionVisible}
        quote={
          interceptionQuote
            ? { text: interceptionQuote.text, author: interceptionQuote.author }
            : { text: '', author: '' }
        }
        summary={interceptionSummary}
        onDismiss={dismissInterception}
      />
    </SafeAreaView>
  );
};

const App: React.FC = () => {
  const [privacyAccepted, setPrivacyAccepted] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(PRIVACY_ACCEPTED_KEY).then((value) => {
      setPrivacyAccepted(value === 'true');
    });
  }, []);

  const handlePrivacyAccepted = () => {
    setPrivacyAccepted(true);
  };

  if (privacyAccepted === null) {
    return null;
  }

  if (!privacyAccepted) {
    return (
      <PrivacyScreen onAccepted={handlePrivacyAccepted} />
    );
  }

  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D',
  },
});

export default App;
