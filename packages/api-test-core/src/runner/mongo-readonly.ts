import { MongoClient, ObjectId } from 'mongodb';

export interface MongoItemDoc {
  _id: ObjectId;
  title: string;
  description?: string | null;
  price: number;
  in_stock: boolean;
  tags: string[];
  owner: string;
  created_at: Date;
  updated_at: Date;
}

export class ReadOnlyMongoClient {
  private client: MongoClient;
  private dbName: string;

  constructor(uri: string, dbName: string) {
    this.client = new MongoClient(uri, { readPreference: 'secondaryPreferred' });
    this.dbName = dbName;
  }

  async connect(): Promise<void> {
    await this.client.connect();
  }

  async getItemById(id: string) {
    return this.client
      .db(this.dbName)
      .collection<MongoItemDoc>('items')
      .findOne({ _id: new ObjectId(id) });
  }

  async close(): Promise<void> {
    await this.client.close();
  }
}
