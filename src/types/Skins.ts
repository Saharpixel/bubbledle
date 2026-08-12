export type Rarity =
    | "Common"
    | "Rare"
    | "Epic"
    | "Legendary";

export interface Skin {
    id: string;
    buster: string;
    skin: string;
    rarity: Rarity;
    energyCost: number;
    image: string;
}