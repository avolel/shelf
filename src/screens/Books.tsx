import { Link } from 'expo-router';
import { View } from 'react-native';

export default function Books() {
    return (
        <View>
            <Link href="/books/1">Book 1</Link>
            <Link href="/books/2">Book 2</Link>
        </View>
    );
}