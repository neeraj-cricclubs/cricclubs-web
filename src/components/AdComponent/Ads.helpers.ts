interface InsertAdsProps {
    data: any;
    adUnitIds: { id: string; sizes: string[] }[];
    insertAdAtPosition: number;
    showAdAtBeginning?: boolean; // New prop to control ad at the beginning
}

export const insertAds = ({
    data,
    adUnitIds,
    insertAdAtPosition,
    showAdAtBeginning = false,
}: InsertAdsProps) => {
    const result = [];
    let adIndex = 0;

    // Only add ad at the beginning if showAdAtBeginning is true
    if (showAdAtBeginning && adUnitIds.length > 0) {
        result.push({
            ...adUnitIds[adIndex % adUnitIds.length],
            type: "ad",
        });
        adIndex++;
    }

    data?.forEach((post, index) => {
        result.push(post);

        if ((index + 1) % insertAdAtPosition === 0 && adUnitIds.length > 0) {
            result.push({
                ...adUnitIds[adIndex % adUnitIds.length],
                type: "ad",
            });
            adIndex++;
        }
    });

    return result;
};
