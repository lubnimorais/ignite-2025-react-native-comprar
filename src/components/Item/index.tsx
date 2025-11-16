import { Text, TouchableOpacity, View } from 'react-native';

import { Trash2 } from 'lucide-react-native';

import { StatusIcon } from '../StatusIcon';

import { FilterStatus } from '@/types/FilterStatus';

import { styles } from './styles';

type ItemData = {
  status: FilterStatus;
  description: string;
};

type IItemProps = {
  data: ItemData;
  onStatus: () => void;
  onRemove: () => void;
};

export function Item({ data, onStatus, onRemove }: IItemProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity activeOpacity={0.7} onPress={onStatus}>
        <StatusIcon status={data.status} />
      </TouchableOpacity>

      <Text style={styles.description}>{data.description}</Text>

      <TouchableOpacity activeOpacity={0.7} onPress={onRemove}>
        <Trash2 size={18} color="#828282" />
      </TouchableOpacity>
    </View>
  );
}
