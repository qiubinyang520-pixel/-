export interface DeviceData {
  id: number;
  type: string;
  sn: string;
  shopId: string;
  region: string;
  deviceStatus: string;
  tradeStatus: string;
  owner: string;
  followUpType: string;
  finalStatus: string;
  area: string;
  amount: number;
}

export type FilterValue = string | 'ALL';
