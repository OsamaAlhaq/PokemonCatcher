import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { Card } from "../components/Card";
import { IPokemonData } from "./index";

export default function FavouritesScreen() {

  const [favorites, setFavorites] = useState<IPokemonData[]>([]);

  useFocusEffect(
    useCallback(() => {
      AsyncStorage.getItem("favourites").then((stored) => {
        setFavorites(stored ? JSON.parse(stored) : []);
      });
    }, [])
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={favorites}
        keyExtractor={(item) => item?.name}
        renderItem={({ item: pokemon }) => (
          <Card {...pokemon} />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No favourites yet. Tap the star on a Pokémon to save it!</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    marginTop: 80,
  },
  emptyText: {
    fontSize: 16,
    color: "#999",
    textAlign: "center",
  },
});
