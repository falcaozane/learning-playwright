export interface PocEnvConfig {
  envName: string;
  baseUrl: string;
  username: string;
  password: string;
  mongoReadUri?: string;
  mongoDbName: string;
}

export interface ItemDto {
  id: string;
  title: string;
  description: string | null;
  price: number;
  in_stock: boolean;
  tags: string[];
  owner: string;
  created_at: string;
  updated_at: string;
}
