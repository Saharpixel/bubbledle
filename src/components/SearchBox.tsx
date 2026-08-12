import type { Skin } from "../types/Skins";

interface SearchBoxProps {
    skins: Skin[];
    search: string;
    setSearch: (value: string) => void;
    selectedSkin: Skin | null;
    setSelectedSkin: (skin: Skin | null) => void;
    guessedIds: string[];
}

function SearchBox({
                       skins,
                       search,
                       setSearch,
                       selectedSkin,
                       setSelectedSkin,
                       guessedIds,
                   }: SearchBoxProps) {
    const filteredSkins = skins
        .filter((item) => {
            const label = `${item.buster} ${item.skin}`.toLowerCase();

            const matchesSearch =
                label.includes(search.toLowerCase());

            const alreadyGuessed =
                guessedIds.includes(item.id);
            

            return matchesSearch && !alreadyGuessed;
        })
        .slice(0, 8);
    const hasResults = filteredSkins.length > 0;
    return (
        <div className="search-wrapper">
            <input
                type="text"
                placeholder="Search Buster — Skin"
                value={search}
                onChange={(event) => {
                    setSearch(event.target.value);
                    setSelectedSkin(null);
                }}
            />
            {search.length > 0 && selectedSkin === null && (
                <div className="search-results">
                    {hasResults ? (
                        filteredSkins.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                className="search-result"
                                onClick={() => {
                                    setSelectedSkin(item);
                                    setSearch(`${item.buster} - ${item.skin}`);
                                }}
                            >
                                <img
                                    src={item.image}
                                    alt={`${item.buster} ${item.skin}`}
                                    className="search-result-image"
                                />

                                <div className="search-result-text">
                                    {item.buster} - {item.skin}
                                </div>
                            </button>
                        ))
                    ) : (
                        <div className="search-no-results">
                            No matching skin
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default SearchBox;