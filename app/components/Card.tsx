import { router } from "expo-router";
import { Image, Pressable, StyleSheet, Text } from "react-native";
import { IPokemonData } from "../(tabs)";

export const Card = ({ name, url }: IPokemonData) => {
    const getId = (url: string) => url.split("/").filter(Boolean).pop();
    const imageUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${getId(url)}.png`;

    const openDetails = (name: string) => {
        router.push(`/details?name=${name}`);
    };

    return (
        <Pressable style={styles.pokemonCard} onPress={() => openDetails(name)}>
            <Text style={styles.pokemonName}>{name}</Text>
            <Image
                source={{ uri: imageUrl }}
                style={styles.pokemonImage}
            />
        </Pressable>
    )
};

const styles = StyleSheet.create({
    pokemonCard: {
        backgroundColor: "white",
        borderRadius: 8,
        padding: 16,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    pokemonName: {
        fontSize: 16,
        textTransform: "capitalize",
        fontWeight: "bold",
    },
    pokemonImage: {
        width: 100,
        height: 100,
        alignSelf: "center"
    },
}); 