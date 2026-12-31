import { Slot } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

export default function RootLayout() {
    return (
        <View style={styles.root}>
        <View style={styles.screen}>
        <Slot />
        </View>
        <Text style={styles.footer}>Shelf, a practice app</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: '#fff' },
    screen: { flex: 1 },
    footer: { padding: 12, fontSize: 12, color: '#555', borderTopWidth: 1,
    borderTopColor: '#ddd' },
});