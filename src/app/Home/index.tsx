import { useEffect, useState } from 'react';

import {
  Alert,
  FlatList,
  Image,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { Filter } from '@/components/Filter';
import { Item } from '@/components/Item';

import { FilterStatus } from '@/types/FilterStatus';

import { IItemStorage, itemStorage } from '@/storage/itemsStorage';

import { styles } from './styles';

const FILTER_STATUS: FilterStatus[] = [FilterStatus.PENDING, FilterStatus.DONE];

export function Home() {
  const [filter, setFilter] = useState<FilterStatus>(FilterStatus.PENDING);
  const [description, setDescription] = useState('');
  const [items, setItems] = useState<IItemStorage[]>([]);

  async function handleAdd() {
    if (!description.trim()) {
      return Alert.alert('Adicionar', 'Informe a descrição para o adicionar.');
    }

    const newItem = {
      id: Math.random().toString(36).substring(2),
      description,
      status: FilterStatus.PENDING,
    };

    await itemStorage.add(newItem);
    await itemsByStatus();

    setDescription('');
    setFilter(FilterStatus.PENDING);

    Alert.alert('Adicionado', `Adicionado ${description}`);
  }

  async function handleRemove(id: string) {
    try {
      await itemStorage.remove(id);

      await itemsByStatus();
    } catch (error) {
      console.log(error);
      Alert.alert('Remover', 'Nao foi possível remover.');
    }
  }

  function handleClear() {
    Alert.alert('Limpar', 'Deseja remover todos os itens?', [
      {
        text: 'Sim',
        style: 'default',
        onPress: async () => onClear(),
      },
      { text: 'Nao', style: 'destructive', onPress: () => null },
    ]);
  }

  async function handleToggleItemStatus(id: string) {
    try {
      await itemStorage.toggleStatus(id);
      await itemsByStatus();
    } catch (error) {
      console.log(error);
      Alert.alert('Erro', 'Nao foi possível atualizar o status.');
    }
  }

  async function onClear() {
    try {
      await itemStorage.clear();
      setItems([]);
    } catch (error) {
      console.log(error);
      Alert.alert('Erro', 'Nao foi possível remover todos os items.');
    }
  }

  async function itemsByStatus() {
    try {
      const response = await itemStorage.getByStatus(filter);

      setItems(response);
    } catch (error) {
      console.log(error);
      Alert.alert('Erro', 'Não foi possivel filtrar os itens.');
    }
  }

  useEffect(() => {
    itemsByStatus();
  }, [filter]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" />

      <Image style={styles.logo} source={require('@/assets/logo.png')} />

      <View style={styles.form}>
        <Input
          placeholder="O que você precisa comprar?"
          value={description}
          onChangeText={(text) => setDescription(text)}
          returnKeyType="done"
          onSubmitEditing={handleAdd}
        />

        <Button title="Adicionar" onPress={handleAdd} />
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          {FILTER_STATUS.map((status) => (
            <Filter
              key={status}
              status={status}
              isActive={status === filter}
              onPress={() => setFilter(status)}
            />
          ))}

          <TouchableOpacity style={styles.clearButton} activeOpacity={0.7}>
            <Text style={styles.clearButtonText} onPress={handleClear}>
              Limpar
            </Text>
          </TouchableOpacity>
        </View>

        <FlatList
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Item
              data={item}
              onStatus={() => handleToggleItemStatus(item.id)}
              onRemove={() => handleRemove(item.id)}
            />
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={() => (
            <Text style={styles.empty}>Nenhum item aqui.</Text>
          )}
        />
      </View>
    </View>
  );
}
