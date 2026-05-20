import { NativeModules } from 'react-native';

interface TeenGuardianNativeModule {
  SERVICE_NAME: string;
  isAccessibilityEnabled(): Promise<boolean>;
  openAccessibilitySettings(): Promise<boolean>;
}

const TeenGuardianNative = NativeModules.TeenGuardian as TeenGuardianNativeModule;
export default TeenGuardianNative;
