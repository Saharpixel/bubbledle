import type { Skin, Rarity } from "../types/Skins.ts";

function createId(buster: string, skin: string) {
    return `${buster}-${skin}`
        .toLowerCase()
        .replace(/\s+/g, "-");
}

export async function loadSkins(): Promise<Skin[]> {
    const response = await fetch("/data/skins.csv");
    const text = await response.text();

    const lines = text.trim().split("\n");
    const dataLines = lines.slice(1);

    return dataLines.map((line) => {
        const [buster, skin, rarity, energy, image] = line
            .split(",")
            .map((value) => value.trim());

        return {
            id: createId(buster, skin),
            buster,
            skin,
            rarity: rarity as Rarity,
            energyCost: Number(energy),
            image: `/skins/${image}`,
        };
    });
}