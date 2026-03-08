import axios from "axios";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, View } from "react-native";
import { Card } from "../components/Card";

export interface IPokemonData {
  name: string;
  url: string;
}

const LIMIT = 20;

export default function HomeScreen() {
  const router = useRouter();
  const [data, setData] = useState<IPokemonData[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const offset = useRef(0);

  const fetchPokemon = async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const response = await axios.get(
        `https://pokeapi.co/api/v2/pokemon?limit=${LIMIT}&offset=${offset.current}`
      );
      const results: IPokemonData[] = response.data?.results ?? [];
      setData((prev) => [...prev, ...results]);
      offset.current += LIMIT;
      if (!response.data?.next) setHasMore(false);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPokemon();
  }, []);

  return (
    <View style={styles.container}>
      {/* SEARCH BAR */}
      <FlatList
        data={data}
        keyExtractor={(item) => item.name}
        renderItem={({ item: pokemon }) => (
          <Card {...pokemon} />
        )}
        onEndReached={fetchPokemon}
        onEndReachedThreshold={0.2}
        windowSize={10}
        ListFooterComponent={loading ? <ActivityIndicator style={styles.loader} /> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loader: {
    padding: 16,
  },
});
