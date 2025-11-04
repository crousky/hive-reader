import { CosmosClient, Database, Container } from '@azure/cosmos';
import { User } from '@hive-reader/shared';

let cosmosClient: CosmosClient | null = null;
let database: Database | null = null;
let usersContainer: Container | null = null;

export function initializeCosmosClient() {
  if (!cosmosClient) {
    const endpoint = process.env.COSMOS_DB_ENDPOINT!;
    const key = process.env.COSMOS_DB_KEY!;
    const databaseId = process.env.COSMOS_DB_DATABASE || 'hive-reader';

    cosmosClient = new CosmosClient({ endpoint, key });
    database = cosmosClient.database(databaseId);
    usersContainer = database.container('users');
  }

  return { cosmosClient, database, usersContainer };
}

export async function getUserByGoogleId(googleId: string): Promise<User | null> {
  const { usersContainer } = initializeCosmosClient();

  try {
    const querySpec = {
      query: 'SELECT * FROM c WHERE c.googleId = @googleId',
      parameters: [{ name: '@googleId', value: googleId }]
    };

    const { resources } = await usersContainer!.items.query<User>(querySpec).fetchAll();
    return resources.length > 0 ? resources[0] : null;
  } catch (error) {
    console.error('Error fetching user by Google ID:', error);
    throw error;
  }
}

export async function getUserById(userId: string): Promise<User | null> {
  const { usersContainer } = initializeCosmosClient();

  try {
    const { resource } = await usersContainer!.item(userId, userId).read<User>();
    return resource || null;
  } catch (error: any) {
    if (error.code === 404) {
      return null;
    }
    console.error('Error fetching user by ID:', error);
    throw error;
  }
}

export async function createUser(user: Omit<User, 'id'>): Promise<User> {
  const { usersContainer } = initializeCosmosClient();

  const newUser: User = {
    id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    ...user
  };

  try {
    const { resource } = await usersContainer!.items.create(newUser);
    return resource as User;
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
}

export async function updateUser(userId: string, updates: Partial<User>): Promise<User> {
  const { usersContainer } = initializeCosmosClient();

  try {
    const { resource: existingUser } = await usersContainer!.item(userId, userId).read<User>();

    if (!existingUser) {
      throw new Error('User not found');
    }

    const updatedUser: User = {
      ...existingUser,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    const { resource } = await usersContainer!.item(userId, userId).replace(updatedUser);
    return resource as User;
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
}
