import { useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';

export default function BookDetail() {
    const { id } = useLocalSearchParams<{ id: string }>();
    return <Text>This is book {id}</Text>;
}