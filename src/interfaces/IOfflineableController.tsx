/**
 * Implemented by all gameControllers which wants offline support
 */

type OfflineDataAction<DataType> {
    data: DataType[]
    syncSingleItem: (item: DataType) => void

    syncMultipleItems: (data: DataType[]) => void
}

interface IOfflineableGameController {

    /**
     * Get an array containing all the offline data sets and their associated actions. 
     * Extends to other forms of data as well, apart from just balls
     * Example: [
        * {
        *  data: ballsData,
        *  syncItem: syncBall
        * },
        * 
        * {
        *   highlightsData,
        *   syncItem: syncSettings
        * }
        * 
        * {
        *   commentary,
        *   syncItem: syncSettings
        * }
     * ]
     */
    getOfflineDataAndActions: () => OfflineDataAction[]
    
    /**
     * Expected to take in the item after sync with the sync status and update it in the local/component state
     */
    updateOfflineDataItem: ({item: IOfflineDataItem, syncStatus: SyncStatus}) => Boolean

    clearOfflineData: () => Boolean
}