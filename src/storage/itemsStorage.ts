import AsyncStorage from '@react-native-async-storage/async-storage';

import { FilterStatus } from '@/types/FilterStatus';

const ITEMS_STORAGE_KEY = '@comprar:items';

export type IItemStorage = {
  id: string;
  description: string;
  status: FilterStatus;
};

async function get(): Promise<IItemStorage[]> {
  try {
    const storage = await AsyncStorage.getItem(ITEMS_STORAGE_KEY);

    const items: IItemStorage[] = storage ? JSON.parse(storage) : [];

    return items;
  } catch (error) {
    throw new Error('ITEMS_GET: ' + error);
  }
}

async function getByStatus(status: FilterStatus): Promise<IItemStorage[]> {
  const items = await get();

  const itemsFilterStatus = items.filter((item) => item.status === status);

  return itemsFilterStatus;
}

async function save(items: IItemStorage[]): Promise<void> {
  try {
    await AsyncStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    throw new Error('ITEMS_SAVE: ' + error);
  }
}

async function add(newItem: IItemStorage): Promise<IItemStorage[]> {
  const items = await get();

  const updatedItems = [...items, newItem];

  await save(updatedItems);

  return updatedItems;
}

async function remove(id: string): Promise<void> {
  const items = await get();

  const updatedItems = items.filter((item) => item.id !== id);

  await save(updatedItems);
}

async function clear(): Promise<void> {
  try {
    await AsyncStorage.removeItem(ITEMS_STORAGE_KEY);
  } catch (error) {
    throw new Error('ITEMS_CLEAR: ' + error);
  }
}

async function toggleStatus(id: string): Promise<void> {
  const items = await get();

  const updatedItems = items.map((item) =>
    item.id === id
      ? {
          ...item,
          status:
            item.status === FilterStatus.PENDING
              ? FilterStatus.DONE
              : FilterStatus.PENDING,
        }
      : item
  );

  await save(updatedItems);
}

export const itemStorage = {
  get,
  getByStatus,
  add,
  remove,
  clear,
  toggleStatus,
};
