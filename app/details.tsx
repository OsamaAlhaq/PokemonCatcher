import FontAwesome from '@expo/vector-icons/FontAwesome';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from "axios";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { IPokemonData } from "./(tabs)";

interface Stat {
  base_stat: number;
  stat: { name: string };
}

interface PokemonType {
  type: { name: string };
}

interface Ability {
  ability: { name: string };
  is_hidden: boolean;
}

interface PokemonDetail {
  id: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number;
  sprites: {
    other: {
      "official-artwork": { front_default: string };
    };
  };
  types: PokemonType[];
  stats: Stat[];
  abilities: Ability[];
}

const TYPE_COLORS: Record<string, string> = {
  normal: "#A8A878",
  fire: "#F08030",
  water: "#6890F0",
  grass: "#78C850",
  electric: "#F8D030",
  ice: "#98D8D8",
  fighting: "#C03028",
  poison: "#A040A0",
  ground: "#E0C068",
  flying: "#A890F0",
  psychic: "#F85888",
  bug: "#A8B820",
  rock: "#B8A038",
  ghost: "#705898",
  dragon: "#7038F8",
  dark: "#705848",
  steel: "#B8B8D0",
  fairy: "#EE99AC",
};

const STAT_LABELS: Record<string, string> = {
  hp: "HP",
  attack: "ATK",
  defense: "DEF",
  "special-attack": "SP.ATK",
  "special-defense": "SP.DEF",
  speed: "SPD",
};

const STAT_COLORS: Record<string, string> = {
  hp: "#FF5959",
  attack: "#F5AC78",
  defense: "#FAE078",
  "special-attack": "#9DB7F5",
  "special-defense": "#A7DB8D",
  speed: "#FA92B2",
};

export default function DetailsScreen() {
  const { name } = useLocalSearchParams();
  const router = useRouter();
  const [pokemon, setPokemon] = useState<PokemonDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [favorite, setFavorite] = useState(false);

  const fetchPokemonStats = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const response = await axios.get(`https://pokeapi.co/api/v2/pokemon/${name}`);
      setPokemon(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const addToFavourites = async () => {
    const newEntry: IPokemonData = {
      name: pokemon!.name,
      url: `https://pokeapi.co/api/v2/pokemon/${pokemon!.id}/`
    };
    const stored = await AsyncStorage.getItem("favourites");
    const existing: IPokemonData[] = stored ? JSON.parse(stored) : [];
    const isFav = existing.some((p) => p.name === newEntry.name);
    const updated = isFav
      ? existing.filter((p) => p.name !== newEntry.name)
      : [...existing, newEntry];
    await AsyncStorage.setItem("favourites", JSON.stringify(updated));
    setFavorite(!isFav);
  };

  useEffect(() => {
    fetchPokemonStats();
    AsyncStorage.getItem("favourites").then((stored) => {
      const existing: IPokemonData[] = stored ? JSON.parse(stored) : [];
      setFavorite(existing.some((p) => p.name === name));
    });
  }, [name]);

  if (loading || !pokemon) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#6890F0" />
      </SafeAreaView>
    );
  }

  const primaryType = pokemon.types[0]?.type.name ?? "normal";
  const themeColor = TYPE_COLORS[primaryType] ?? "#A8A878";
  const artwork = pokemon.sprites.other["official-artwork"].front_default;

  return (
    <SafeAreaView style={styles.container}>
      {/* Back Button */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.navButton} onPress={() => router.back()}>
          <FontAwesome size={22} name="arrow-left" color={"#000"} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.navButton} onPress={addToFavourites}>
          <FontAwesome size={22} name="star" color={favorite ? "red" : "#000"} />
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Hero */}
        <View style={[styles.hero, { backgroundColor: themeColor }]}>
          <Text style={styles.pokedexNumber}>#{String(pokemon.id).padStart(3, "0")}</Text>
          <Image source={{ uri: artwork }} style={styles.artwork} />
          <Text style={styles.pokemonName}>{pokemon.name}</Text>
          <View style={styles.typesRow}>
            {pokemon.types.map(({ type }) => (
              <View
                key={type.name}
                style={[styles.typeBadge, { backgroundColor: "rgba(255,255,255,0.25)" }]}
              >
                <Text style={styles.typeText}>{type.name.toUpperCase()}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Physical */}
        <View style={styles.card}>
          <View style={styles.physicalRow}>
            <View style={styles.physicalItem}>
              <Text style={styles.physicalValue}>{(pokemon.weight / 10).toFixed(1)} kg</Text>
              <Text style={styles.physicalLabel}>Weight</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.physicalItem}>
              <Text style={styles.physicalValue}>{(pokemon.height / 10).toFixed(1)} m</Text>
              <Text style={styles.physicalLabel}>Height</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.physicalItem}>
              <Text style={styles.physicalValue}>{pokemon.base_experience}</Text>
              <Text style={styles.physicalLabel}>Base EXP</Text>
            </View>
          </View>
        </View>

        {/* Abilities */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Abilities</Text>
          <View style={styles.abilitiesRow}>
            {pokemon.abilities.map(({ ability, is_hidden }) => (
              <View
                key={ability.name}
                style={[styles.abilityBadge, is_hidden && styles.abilityHidden]}
              >
                <Text style={[styles.abilityText, is_hidden && styles.abilityHiddenText]}>
                  {ability.name.replace("-", " ")}
                </Text>
                {is_hidden && <Text style={styles.hiddenLabel}>Hidden</Text>}
              </View>
            ))}
          </View>
        </View>

        {/* Base Stats */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Base Stats</Text>
          {pokemon.stats.map(({ stat, base_stat }) => (
            <View key={stat.name} style={styles.statRow}>
              <Text style={[styles.statLabel, { color: STAT_COLORS[stat.name] ?? "#999" }]}>
                {STAT_LABELS[stat.name] ?? stat.name.toUpperCase()}
              </Text>
              <Text style={styles.statValue}>{base_stat}</Text>
              <View style={styles.statBarTrack}>
                <View
                  style={[
                    styles.statBarFill,
                    {
                      width: `${Math.min((base_stat / 255) * 100, 100)}%`,
                      backgroundColor: STAT_COLORS[stat.name] ?? themeColor,
                    },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
    position: "relative",
  },
  content: {
    paddingBottom: 32,
  },
  navButton: {
    backgroundColor: "white",
    borderRadius: 40,
    zIndex: 10,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginRight: 12,
  },
  buttonContainer: {
    position: "absolute",
    flexDirection: "row",
    top: 80,
    left: 20,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  hero: {
    alignItems: "center",
    paddingTop: 24,
    paddingBottom: 36,
  },
  pokedexNumber: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 1,
    alignSelf: "flex-end",
    marginRight: 20,
  },
  artwork: {
    width: 200,
    height: 200,
  },
  pokemonName: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "700",
    textTransform: "capitalize",
    marginTop: 8,
    letterSpacing: 0.5,
  },
  typesRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
  },
  typeBadge: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 20,
  },
  typeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1,
  },
  card: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  physicalRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  physicalItem: {
    alignItems: "center",
    flex: 1,
  },
  physicalValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1a1a1a",
  },
  physicalLabel: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
  },
  divider: {
    width: 1,
    height: 40,
    backgroundColor: "#eee",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 14,
  },
  abilitiesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  abilityBadge: {
    backgroundColor: "#F0F0F0",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: "center",
  },
  abilityHidden: {
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fff",
    borderStyle: "dashed",
  },
  abilityText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#333",
    textTransform: "capitalize",
  },
  abilityHiddenText: {
    color: "#999",
  },
  hiddenLabel: {
    fontSize: 10,
    color: "#bbb",
    marginTop: 2,
  },
  statRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    gap: 10,
  },
  statLabel: {
    width: 56,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  statValue: {
    width: 32,
    fontSize: 13,
    fontWeight: "600",
    color: "#333",
    textAlign: "right",
  },
  statBarTrack: {
    flex: 1,
    height: 6,
    backgroundColor: "#F0F0F0",
    borderRadius: 3,
    overflow: "hidden",
  },
  statBarFill: {
    height: 6,
    borderRadius: 3,
  },
});
