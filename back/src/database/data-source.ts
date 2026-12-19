import 'dotenv/config';
import { DataSource } from 'typeorm';
import { ENTITIES } from './entities';

/** Used by the TypeORM CLI (migrations) and the seed script. */
export default new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: ENTITIES,
  migrations: [__dirname + '/migrations/*.{ts,js}'],
});
