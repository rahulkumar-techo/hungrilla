import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';

export const useGetAppEnvironment = () => {
  // 1. Check if running inside the Expo Go app
  const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

  // 2. Check if running inside a custom native Development Build (Dev Client)
  const isDevBuild = Constants.executionEnvironment === ExecutionEnvironment.Standalone && __DEV__;

  // 3. Check if running as a standalone Native App (Production/Release Build)
  const isProductionNative = Constants.executionEnvironment === ExecutionEnvironment.Standalone && !__DEV__;

  // 4. Verify if the current operating system is specifically Android
  const isAndroid = Platform.OS === 'android';

  return {
    isExpoGo,
    isDevBuild,
    isProductionNative,
    isAndroid,
    environmentName: isExpoGo 
      ? 'Expo Go' 
      : isDevBuild 
      ? 'Development Build' 
      : 'Production Native App'
  };
};

