export const roadTileAssetKeys = {
    isolated: 'city.roads.isolated',
    endW: 'city.roads.endW',
    straightWE: 'city.roads.straightWE',
    cornerWN: 'city.roads.cornerWN',
    cornerWS: 'city.roads.cornerWS',
    tNoE: 'city.roads.tNoE',
    cross: 'city.roads.cross'
} as const;

export const roadTileAssetDefinitions = [
    {
        key: roadTileAssetKeys.isolated,
        path: 'assets/city/roads/road_isolated.png'
    },
    {
        key: roadTileAssetKeys.endW,
        path: 'assets/city/roads/road_end_w.png'
    },
    {
        key: roadTileAssetKeys.straightWE,
        path: 'assets/city/roads/road_straight_w_e.png'
    },
    {
        key: roadTileAssetKeys.cornerWN,
        path: 'assets/city/roads/road_corner_w_n.png'
    },
    {
        key: roadTileAssetKeys.cornerWS,
        path: 'assets/city/roads/road_corner_w_s.png'
    },
    {
        key: roadTileAssetKeys.tNoE,
        path: 'assets/city/roads/road_t_no_e.png'
    },
    {
        key: roadTileAssetKeys.cross,
        path: 'assets/city/roads/road_cross.png'
    }
] as const;
