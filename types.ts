export interface PingPoint {
  time: string;
  latency: number;
  status: 'ok' | 'timeout' | 'high';
}

export interface NetworkStats {
  avgPing: number;
  jitter: number;
  packetLoss: number;
  packetsSent: number;
  packetsLost: number;
}

export interface OnuData {
  mac: string;
  rxPower: number; // dBm
  txPower: number; // dBm
  temperature: number; // Celsius
  voltage: number; // V
  status: 'Online' | 'Offline' | 'LOS' | 'DyingGasp';
}

export interface IspInfo {
  ip: string;
  isp: string;
  location: string;
  asn: string;
}

export enum TestState {
  IDLE = 'IDLE',
  RUNNING = 'RUNNING',
  COMPLETE = 'COMPLETE'
}