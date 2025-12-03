import { OnuData, IspInfo } from '../types';

// Simulates fetching ONU hardware data
export const fetchOnuData = (): Promise<OnuData> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Simulate slight fluctuations in optical power
      const fluctuation = (Math.random() * 0.4) - 0.2; 
      resolve({
        mac: '48:57:02:F3:A1:B9',
        rxPower: -19.45 + fluctuation, // Healthy range typically -15 to -25
        txPower: 2.2,
        temperature: 42.5,
        voltage: 3.3,
        status: 'Online'
      });
    }, 500);
  });
};

// Simulates WHOIS/ISP lookup
export const fetchIspInfo = (): Promise<IspInfo> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        ip: '203.0.113.45',
        isp: 'SuperFiber Networks Ltd.',
        location: 'Metropolis, NY',
        asn: 'AS12345'
      });
    }, 800);
  });
};

// Simulate a single ping
export const simulatePing = (): Promise<number | null> => {
  return new Promise((resolve) => {
    const isLoss = Math.random() > 0.98; // 2% chance of packet loss
    const latencyBase = 3; // ms
    const jitter = Math.random() * 15; // 0-15ms jitter
    
    const delay = latencyBase + jitter;
    
    setTimeout(() => {
      if (isLoss) resolve(null);
      else resolve(delay);
    }, delay); // Simulate the actual network wait time
  });
};