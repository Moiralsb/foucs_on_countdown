import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CardsProvider } from './src/context/CardsContext';
import { AppNavigator } from './src/navigation';

export default function App() {
  return (
    <SafeAreaProvider>
      <CardsProvider>
        <AppNavigator />
        <StatusBar style="dark" />
      </CardsProvider>
    </SafeAreaProvider>
  );
}
