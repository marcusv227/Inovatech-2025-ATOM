import * as Battery from 'expo-battery';
import { useEffect, useState } from 'react';

export function useBattery() {
  const [batteryLevel, setBatteryLevel] = useState<number>(0);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let subscription: Battery.Subscription | null = null;

    const fetchBattery = async () => {
      // Pega o nível atual (retorna entre 0.0 e 1.0)
      const level = await Battery.getBatteryLevelAsync();
      setBatteryLevel(Math.round(level * 100));
      setIsLoaded(true);
    };

    fetchBattery();

    // Adiciona listener para mudanças no nível da bateria
    subscription = Battery.addBatteryLevelListener(({ batteryLevel }) => {
      setBatteryLevel(Math.round(batteryLevel * 100));
    });

    return () => {
      subscription?.remove();
    };
  }, []);

  return { batteryLevel, isLoaded };
}