# Cricket Match Formats Documentation

## Overview

The application supports six different cricket match formats, each with unique rules and scoring mechanisms. This document provides detailed information about each format, including their specific rules, scoring mechanisms, and special conditions.

---

## 1. T20 (Twenty20) Format

### Basic Rules

- **Overs**: 20 overs per innings (limited)
- **Balls Per Over**: 6
- **Innings**: 2 innings (one per team)
- **All Out**: Match ends if batting team loses all wickets
- **Duration**: Approximately 3-4 hours

Scoring Rules

Standard cricket scoring applies
Team with higher score after both innings wins
Super over in case of tie
Target chase in second innings

Special Conditions

All out when batting team loses 10 wickets
Second innings target is first innings score plus one
Super over triggered when scores are tied after completion

## 2. ODI (One Day International) Format

### Basic Rules

- **Overs**: 50 overs per innings (limited)
- **Balls Per Over**: 6
- **Innings**: 2 innings (one per team)
- **All Out**: Match ends if batting team loses all wickets
- **Duration**: 7-8 hours

Implementation

Identical to T20 in terms of rules and logic
Only difference is the number of overs (50 vs 20)
All T20 rules and conditions apply

Special Features

DLS Support: Can have revised targets due to interruptions
Super over in case of tie
Same all-out and target chase rules as T20

## 3. Test Match Format

### Basic Rules

- **Overs**: Unlimited
- **Balls Per Over**: 6
- **Innings**: 4 innings (two per team)
- **All Out**: No match-ending condition except all wickets
- **Duration**: Up to 5 days (90 overs per day)

Scoring Rules

Teams bat twice (two innings each)
No time limit on overs
Match can end in draw
No super over in Test cricket

Innings Flow

First Innings: Team 1 bats
Second Innings: Team 2 bats
Third Innings: Determined by match situation or follow-on
Fourth Innings: Remaining team bats

Special Conditions

Follow-On: Can be enforced if lead is substantial
Declaration: Team can voluntarily end their innings (future enhancement)
Draw: Match can end without result

## 4. 100-Ball Format (The Hundred)

### Basic Rules

- **Overs**: 20 sets of 5 balls (100 balls total per innings)
- **Balls Per Over**: 5
- **Total Balls**: 100 per innings
- **Innings**: 2 innings (one per team)
- **Duration**: Approximately 2.5 hours

Key Differences from T20

5 balls per over instead of 6
Overs displayed as multiples of 5 balls
All other rules same as T20

Special Features

Super over uses 5 balls (not 6)
Strike rate and economy calculated per 100 balls
Same all-out and target chase rules as T20

## 5. Pair Cricket Format

### Basic Rules

- **Overs**: Configurable (typically 20-50 overs)
- **Balls Per Over**: 6
- **Unique Feature**: Batsmen bat in pairs
- **All Out**: Match continues until overs complete
- **Duration**: Varies based on overs configuration

### Special Configuration (API Response)

| Parameter           | Description                                       |
| ------------------- | ------------------------------------------------- |
| `startingScore`     | Initial score for each innings                    |
| `oversPerPair`      | Number of overs each pair bats                    |
| `runsGainPerWicket` | Runs added to bowling team when wicket falls      |
| `runsLostPerWicket` | Runs deducted from batting team when wicket falls |

Match Flow
Innings Start

Before the first ball, add starting score to the innings using "Add Penalties" ball type

During Batting (Within Pair Overs)
When a wicket falls within the pair overs:

Batting Team: Loses runs (runsLostPerWicket) via "Remove Penalties" ball type
Bowling Team: Gains runs (runsGainPerWicket) added to their score when they bat
Batting continues even after wicket falls

End of Pair Overs
At the completion of overs per pair:

Both batsmen are automatically retired out
New pair comes in to bat for next set of overs

Key Rules

No All-Out Scenario: Match only ends when all overs are completed
Continuous Batting: Even if both batsmen of a pair are dismissed, they continue batting until their allocated overs are complete
Penalty System: Runs are added/deducted based on wickets
Automatic Retirement: Both batsmen retire when their pair overs complete

## 6. 2X Format

### Basic Rules

- **Overs**: Configurable (typically 20-40 overs total per team)
- **Balls Per Over**: 6
- **Unique Feature**: Teams bat twice in the same match
- **Innings Structure**: Split innings based on half-overs
- **Duration**: Approximately 1.5x standard T20 duration

Match Flow
Innings Order

Innings 1 (First Half): Team 1 bats for half the overs
Innings 2 (First Half): Team 2 bats for half the overs
Innings 1 (Second Half): Team 1 continues batting for remaining overs
Innings 2 (Second Half): Team 2 continues batting for remaining overs

Detailed Flow
For a 20-over match:
Phase 1: Team 1 First Batting

Team 1 bats for 10 overs (half of 20)
After 10 overs complete OR all wickets down, switch to Phase 2

Phase 2: Team 2 First Batting

Team 2 bats for 10 overs
After 10 overs complete OR all wickets down, switch to Phase 3

Phase 3: Team 1 Second Batting

Team 1 continues their innings for remaining 10 overs
Shows "Continue First Innings" button
Only if Team 1 is not all out in first phase
After completing all 20 overs OR all out, switch to Phase 4

Phase 4: Team 2 Second Batting

Team 2 continues their innings for remaining 10 overs
Shows "Continue Second Innings" button
Match ends after this phase

### Transition Rules

#### When to Switch Innings

**Phase 1 → Phase 2 (Team 1 to Team 2):**

When Team 1 completes half the overs, OR
When Team 1 is all out before half overs

**Phase 2 → Phase 3 (Team 2 to Team 1):**

When Team 2 completes half the overs, OR
When Team 2 is all out before half overs
Only if Team 1 is not all out (otherwise skip to Phase 4)

**Phase 3 → Phase 4 (Team 1 to Team 2):**

When Team 1 completes all overs, OR
When Team 1 is all out

### Scoring Rules

- Each team's score is cumulative across both batting phases
- **Team 1 Total Score** = Phase 1 runs + Phase 3 runs
- **Team 2 Total Score** = Phase 2 runs + Phase 4 runs

---

# Live Scoring Documentation

# Live Scoring System Overview

## Core Functionality

The Live Scoring System is a comprehensive solution for managing cricket matches in real-time. It handles all aspects of match scoring, player management, and match flow control. The system is built with React Native and follows a Redux-based state management pattern.

## Key Components

### 1. Match Flow Management

- Handles different match formats (T20, ODI, Test, Super Over)
- Manages innings transitions and declarations
- Tracks match state (in-progress, completed, abandoned)
- Handles match interruptions and resumptions

### 2. Player Management

- Tracks player statistics in real-time
- Manages player substitutions and retirements
- Handles player roles (batsmen, bowlers, fielders)
- Maintains batting and bowling orders

### 3. Ball-by-Ball Scoring

- Records each ball with detailed information
- Handles all ball types (regular, wides, no-balls, byes, etc.)
- Manages over progression and bowler changes
- Tracks partnership and individual statistics

### 4. Real-time Updates

- Synchronizes data across devices
- Handles offline scenarios with local storage
- Provides immediate feedback on match events
- Updates scorecards and statistics in real-time

## Technical Architecture

### State Management

- Uses Redux for global state management
- Implements middleware for API calls and side effects
- Maintains consistent state across components

### API Integration

- Fetches match data from the server
- Saves match progress
- Handles authentication and authorization

### Offline Support

- Caches match data locally
- Queues actions when offline
- Synchronizes when connection is restored

## User Interface

- Responsive design for different screen sizes
- Intuitive controls for scorers
- Real-time scoreboard updates
- Comprehensive statistics display

---

## Detailed Implementation

When we enter the Scoring screen, the system fetches `getLiveMatchInfo` API and `getBalls` API to get the match details. If the `getBalls` API is successful, we call the `calculateCurrentInningsData` method to calculate the current innings data.

### Methods from CricketController

### `BallObject` Interface

This interface defines the structure of a ball object used throughout the scoring system.

````typescript
interface BallObject {
  ball?: number;                  // Ball number in the over
  ballId?: number;                // Unique identifier for the ball
  ballType: string;               // Type of ball (e.g., "Good Ball", "Wide", "No Ball")
  ballInstance: number;           // Instance number of the ball
  ballRequestFrom?: string;       // Source of the ball request
  batsman?: number;               // ID of the batsman
  bowler?: number;                // ID of the bowler
  clientId?: number;              // Client identifier
  comment?: string;               // Any comments related to the ball
  inningsNumber?: number;         // Current innings number
  isFour?: boolean;               // Whether the ball resulted in a four
  isSaved?: boolean;              // Whether the ball has been saved
  isSix?: boolean;                // Whether the ball resulted in a six
  isAllOut: boolean;              // Whether the innings is all out
  isSuperOver?: number;           // Whether this is part of a super over
  noBallCustomRuns?: number;      // Custom runs for no balls
  outMethod?: string;             // Method of dismissal (if any)
  outPerson?: number;             // ID of the player who got out
  over?: number;                  // Current over number
  runner?: number;                // ID of the runner (if any)
  runs?: number | string;         // Runs scored from the ball
  wicketTaker1?: number;          // Primary wicket taker
  wicketTaker2?: number;          // Secondary wicket taker (for run outs, etc.)
  seriesType?: string;            // Type of match series
  substituteName?: string;        // Name of substitute fielder (if any)
  pitchMap?: string;              // Pitch map data
  direction?: string;             // Direction of the shot
  isEditBall?: boolean;           // Whether this is an edited ball
  calculateBeforeApiCall?: boolean; // Whether to calculate before API call
  isDelayedMatch?: boolean;       // Whether this is a delayed match
  actionsBeforeBall?: string[];   // Actions to perform before the ball
  drsLastBall?: (isDrs: boolean) => void; // DRS callback
  onCreateSuccessCallback?: () => void; // Callback on successful creation
  isSelectPlayer?: boolean;       // Whether to select a player
  passPreviousBall?: boolean;     // Whether to pass the previous ball data
  isNewBall?: boolean;            // Whether this is a new ball
  // Added documentation for BallObject interface
  /**
   * BallObject interface documentation
   *
   * This interface defines the structure of a ball object used throughout the scoring system.
   * It includes properties for ball number, ball type, batsman, bowler, and more.
   */
}

### `calculateCurrentInningsData()`

This method is responsible for calculating and updating the current innings data based on the match progress. It handles different match scenarios including regular innings and super over situations.

**Key Functionality:**

**Super Over Handling**
Checks if a super over has started
If yes, calculates super over specific data

**Regular Innings Processing:**

- For first innings: Processes if there are any balls bowled in the first innings
- For second innings: Processes if there are any balls bowled in the second innings
- Special handling for 2X format matches

**2X Format Specific Logic:**

- Calculates the number of balls for half innings
- Tracks good balls bowled in each innings
- Manages the transition between first and second halves of each innings
- Handles the "Continue Innings" functionality for split innings

**State Management:**

- Updates Redux store with current match data
- Maintains the scorecard and match statistics
- Handles the display of current over information

**Team and Player Data Setup (For Each Innings):**

For every innings (including follow-on innings 3 and 4), the method performs the following setup in the Redux store:

- **Batting Team Players:** Sets the current batting team's players list
- **Bowling Team Players:** Sets the current bowling team's players list
- **Team Names:** Updates the batting and bowling team names based on the current innings
- **Batting Order:** Maintains and updates the batting order for the current innings
- Sets the current innings number (1, 2, 3, 4)
- Updates the current innings balls with innings data
- Triggers innings calculation for the current innings
- Updates the match innings data with details including:
  - Current over progress (handling both complete and incomplete overs)
  - Current innings score
  - Number of wickets fallen
- Sets up team and player data:
  - Updates batting and bowling team players lists
  - Sets the current batting and bowling team names
  - Maintains and updates the batting order

This setup is part of the standard processing for each innings and ensures that the UI always reflects the correct teams and players for the current state of the match, handling all possible innings scenarios including normal innings, follow-ons, and the 2X format's split innings.

This method is central to the scoring system, ensuring that all match data is accurately calculated and displayed throughout the course of the game, especially in complex formats like 2X where innings are split into multiple phases.

### `calculateBalls()`

This method processes innings data for the current innings and updates various match states. It's a core method that orchestrates several calculations based on the provided ball data.

**Parameters:**
`data`: Array of `BallObject` containing innings information for the current innings

**Functionality:**

- **Last Ball Processing**

  - Retrieves the most recent ball object for strike management

- **Over Calculation**

  - Tracks and updates the current over number and ball count
  - Handles over completion and transition to new overs

- **Player and Bowling Data**

  - Updates striker and non-striker information
  - Manages bowler data and bowling figures
  - Tracks bowler spells and over progress

- **Score Calculation**

  - Calculates the current innings total
  - Updates run rates and required run rate if applicable
  - Maintains partnership information

- **Wicket Management**

  - Tracks dismissed players
  - Updates fall of wickets
  - Manages batting order changes after dismissals

- **Strike Rotation**
  - Automatically handles strike rotation based on runs scored
  - Manages non-striker rotation for odd/even runs
  - Handles special cases like boundaries and byes

This method serves as the central coordinator for all innings processing, ensuring that every delivery is accurately reflected in the match state.

### `calculateOverNumber()`

This method calculates and updates the current over number and ball count based on the provided innings data.

**Parameters:**
`data`: Array of `BallObject` containing innings information

**Functionality:**

- **Over Identification**

  - Identifies the current match over being bowled
  - Filters and sorts balls for the current over, excluding special ball types like "Auto Comment Ball"

- **Over Tracking**

  - Tracks both complete overs and balls in the current over
  - Maintains separate tracking for all balls in the current over (including special balls)

- **State Management**
  - Updates the Redux store with the current over progress
  - Handles the transition between overs when the over is complete
  - Updates the UI to reflect the current over and ball count

This method is essential for maintaining accurate over-by-over progress during the match and ensuring the scoreboard displays the correct over information.

### `calculateStrikerNonStrikerAndBowlingData()`

This method calculates and updates the striker, non-striker, and bowler statistics based on the innings data. It's responsible for maintaining the batting and bowling metrics for the current match state.

**Parameters:**

- `data`: Array of `BallObject` containing innings information

**Default Batsman Object Structure:**

```typescript
{
  id: string | null;
  name: string;
  balls: number;
  runs: number;
  "4s": number;
  "6s": number;
  sr: number;
}
````

**Functionality:**

- **Striker Calculation**

  - Initializes a striker object with default values
  - Handles special case for Pair Cricket format
  - Updates striker's statistics including runs, balls faced, 4s, 6s, and strike rate
  - Considers different ball types (regular, no-balls) for accurate statistics
  - Updates the Redux store with the current striker's information

- **Non-Striker Calculation**

  - Initializes a non-striker object with default values
  - Handles special case for Pair Cricket format
  - Updates non-striker's statistics including runs, balls faced, 4s, 6s, and strike rate
  - Considers different ball types for accurate statistics
  - Updates the Redux store with the current non-striker's information

- **Bowling Data**
  - Triggers the calculation of bowler statistics through `calculateBowlersData()` method

This method is crucial for maintaining the live statistics of both batsmen and bowlers, ensuring the scorecard reflects the current state of the match accurately.

### `calculateBowlersData()`

This method calculates and updates the bowling statistics for both the current and previous bowlers based on the innings data.

**Parameters:**

- `data`: Array of `BallObject` containing innings information

**Functionality:**

- **Current Bowler Statistics**

  - Initializes a bowler object with default values
  - Filters data for the current bowler's deliveries
  - Calculates:
    - Wickets taken (excluding certain dismissal types)
    - Runs conceded (including extras like wides and no-balls)
    - Balls bowled (only counting valid deliveries)
    - Maiden overs (using `calculateMaidenOver()`)
    - Economy rate
  - Updates the Redux store with the current bowler's information

- **Previous Bowler Statistics**
  - Identifies the bowler from the previous over
  - Calculates similar statistics for the previous bowler
  - Updates the Redux store with the previous bowler's information

**Default Bowler Object Structure:**

```typescript
{
  id: string | null;
  name: string;
  balls: number;
  maiden: number;
  runs: number;
  wickets: number;
  economy: string;
}
```

### `removeByeAndLegByeFromBowlerRuns()`

This utility method calculates the runs that should be attributed to the bowler from deliveries that include byes or leg byes.

**Parameters:**

- `data`: A single `BallObject` containing ball information

**Returns:**

- `number`: The number of runs to be attributed to the bowler

**Functionality:**

- Handles special cases for deliveries with byes and leg byes
- For no-ball byes/leg byes, calculates the difference between total runs and no-ball runs
- Returns 0 for non-bye/leg-bye deliveries

### `calculateMaidenOver()`

This method calculates the number of maiden overs bowled by a bowler.

**Parameters:**

- `overs`: Array of `BallObject` containing ball information for the bowler
- `goodBallsBowlerMaidensArr`: Array of strings representing valid ball types for maiden over calculation

**Returns:**

- `number`: Count of maiden overs

**Functionality:**

- Filters balls to include only valid deliveries for maiden over calculation
- Groups balls by over number
- Counts how many complete overs had zero runs scored
- Considers an over complete only if it has the required number of valid deliveries
- Returns the total count of maiden overs

### `calculateInningsScoreAndStoreInRedux()`

This method calculates the total runs scored in the current innings and updates the Redux store with the calculated score.

**Parameters:**

- `data`: Array of `BallObject` containing ball-by-ball information for the innings

**Functionality:**

- Calls `calculateInningsScore()` to compute the total runs from the provided ball data
- Updates the Redux store with the calculated innings score using `setCurrentInningsScore` action
- Serves as a bridge between the calculation logic and the Redux state management

### `calculateInningsScore()`

This helper method calculates the total runs scored in an innings based on the provided ball data.

**Parameters:**

- `data`: Array of `BallObject` containing ball information for the innings

**Returns:**

- `number`: Total runs scored in the innings

**Functionality:**

- Filters out "Auto Comment Ball" entries as they don't affect the score
- Processes each ball to calculate the total runs:
  - For "Remove Penalties" ball type, subtracts the absolute value of runs
  - For all other valid ball types, adds the runs to the total
- Handles both positive and negative runs (penalties)
- Returns the final calculated innings total

### `calculateOutPlayersAndStoreInRedux()`

This method identifies all players who have been dismissed in the current innings and updates the Redux store with this information.

**Parameters:**

- `data`: Array of `BallObject` containing ball information for the innings

**Functionality:**

- Calls `calculateOutPlayers()` to process the ball data and identify dismissed players
- Updates the Redux store with the list of out players using `setOutPlayersList` action
- Essential for tracking and displaying the fall of wickets and other dismissal-related statistics
- Used in conjunction with other calculation methods to maintain up-to-date match state

### `calculateOutPlayers()`

This helper method processes the ball data to identify and return a list of players who have been dismissed.

**Parameters:**

- `data`: Array of `BallObject` containing ball information for the innings

**Returns:**

- `Array`: List of player IDs who have been dismissed

**Functionality:**

- Iterates through all balls in the provided data
- Identifies balls that resulted in a dismissal (excluding run-outs indicated by "rt" outMethod)
- Compiles a list of all dismissed players' IDs
- Returns the list of out players for further processing

### `calculateTeamsDataForSuperOver()`

This method determines and sets the batting and bowling team details specifically for super over scenarios.

**Parameters:**

- `data`: Array of `BallObject` containing super over ball information

**Functionality:**

- Identifies which team is currently batting in the super over by checking the last ball's batsman
- Sets the appropriate team as batting and the other as bowling
- Updates Redux store with:
  - Batting and bowling team players
  - Team names
  - Batting order
- Ensures the UI reflects the correct teams during super over play

### `calculateSuperOverBalls()`

This method handles the complex logic for calculating and updating super over statistics and match state.

**Functionality:**

- Processes both innings of a super over separately
- For each innings:
  - Filters and processes only super over balls
  - Tracks wickets and valid deliveries
  - Updates the match state with current score and wickets
  - Handles special cases for different match formats (e.g., 100-ball cricket)
- Manages the transition between super over innings
- Updates the Redux store with current match status

**Key Features:**

- Supports different ball counts for different formats (e.g., 6-ball or 5-ball super overs)
- Handles all-out scenarios
- Maintains accurate score and wicket counts
- Updates the UI with real-time super over progress

### `checkForSuperOver()`

This method checks if a super over is in progress or has been triggered.

**Returns:**

- `boolean`: `true` if super over is active or has been triggered, `false` otherwise

**Functionality:**

- Checks both innings for super over balls
- Considers the `isSuperOverClicked` flag in Redux state
- Updates the Redux state to indicate super over status
- Used to determine if super over rules should be applied

### `setTeamsData(team)`

This utility method sets up the batting and bowling teams in the Redux store.

**Parameters:**

- `team`: Number indicating which team should be set as batting (1 or 2)

**Functionality:**

- Updates Redux store with:
  - Batting and bowling team players
  - Team names
  - Batting order
- Used during normal innings to switch between batting and bowling sides
- Ensures the UI always reflects the correct team configurations

### `calculatePenalityyRuns()`

This method calculates penalty runs for specific match formats like Pair Cricket.

**Parameters:**

- `data`: Array of `BallObject` containing ball information

**Returns:**

- `number`: Total penalty runs to be applied

**Functionality:**

- Specifically handles Pair Cricket format penalties
- Processes "Remove Penalties" ball types
- Calculates penalty runs based on the match configuration
- Returns the total penalty runs to be applied to the score

### `deleteBall(clientId?: number, inningsNumber?: number, deleteBallIds?: number[])`

This asynchronous method handles the deletion of balls from the match, supporting both single and multiple ball deletions.

**Parameters:**

- `clientId`: (Optional) The unique identifier of the ball to delete
- `inningsNumber`: (Optional) The innings number from which to delete the ball
- `deleteBallIds`: (Optional) Array of ball IDs to delete in bulk

**Functionality:**

- Handles both single ball and bulk ball deletions
- Manages special cases including:
  - Bowler run-up balls (start/stop)
  - Bowler count balls
  - Super over scenarios
  - 2X format specific logic
- Updates Redux store with modified ball data
- Maintains data consistency across:
  - Current innings
  - Match statistics
  - Local storage
  - Server state (via API calls)
- Handles special match formats (Pair Cricket, 2X, etc.)
- Updates scoreboard if connected

### `getUnsavedBalls()`

This method retrieves all unsaved balls from local storage across all innings. It's primarily used for synchronizing local data with the server.

**Returns:**

- `BallObject[]`: An array of ball objects that haven't been saved to the server yet

**Functionality:**

1. Initializes the `OfflineController` to access local storage
2. Retrieves all saved balls data using `offlineController.getSavedBalls()`
3. Checks each innings (from 4 to 1) for unsaved balls:
   - Filters balls where `isSaved` is `false`
   - Handles both array and single object returns from the filter operation
   - Accumulates unsaved balls into a single array
4. Returns the combined list of all unsaved balls across all innings

### `saveBallsInServer(data: BallObject[], onCreateSuccessCallback?)`

This asynchronous method handles the saving of ball data to the server, including processing pending deletions and managing special match formats like 2X and Super Over.

**Parameters:**

- `data`: Array of `BallObject` containing the ball data to be saved
- `onCreateSuccessCallback`: Optional callback function executed after successful save

**Functionality:**

**Initialization and Deletion Handling**

- Initializes `OfflineController` for local storage operations
- Retrieves any balls marked for deletion using `getDeletedBalls()`
- Prepares the API payload with match and club information

**Server Communication**

- Dispatches `saveBallsThunk` to save balls to the server
- Handles the response to determine success or failure
- Processes pending ball deletions if the save is successful
- Updates local storage with the latest ball data

**Special Format Handling**

- **2X Format Matches:**
  - Calculates total and half-innings ball counts
  - Tracks good balls bowled in each innings
  - Manages the continuation of innings based on ball counts
  - Handles transitions between innings halves
- **Super Over:**
  - Detects Super Over start using `checkForSuperOver()`
  - Triggers special ball calculations with `calculateSuperOverBalls()`

**State Management**

- Updates local storage with the latest ball data
- Manages Redux state for ongoing matches
- Handles first and second innings continuations
- Tracks wickets and player statistics

**Error Handling**

- Catches and logs errors during the save process
- Handles specific error codes (e.g., IPE500) with appropriate actions
- Ensures UI updates occur in the `finally` block

**Cleanup**

- Executes the success callback if provided
- Triggers a UI update to reflect the latest state
- Maintains data consistency across all states

### `createBall(ballObject)`

This is the core method that handles the creation and processing of each ball in a cricket match. It manages the complete lifecycle of a ball from creation to persistence, including special cases like DRS, Pair Cricket, and Super Overs.

**Ball Identification and Initialization**

- Identifies the last ball (`prevBallObject`) and the ball before that (`prevToPrevBallObject`)
- Handles Super Over scenarios by checking the current innings and ball data
- Retrieves the number of balls per over from Redux state
- Initializes the current over number from parameters or match state

**Ball Number Calculation**

- Determines the next ball number based on the previous ball's type
- Handles special cases:
  - DRS reviews and interruptions
  - Pair Cricket specific rules
  - Super Over scenarios
- Maintains accurate ball counting across different delivery types

**Pair Cricket Special Handling**

- Adds a 2-second delay after a wicket falls in Pair Cricket
- Creates a special `pairCricketPenalitiesObj` with type "Remove Penalties"
- Deducts runs after a wicket using a decremented `clientId` for correct ordering
- Adds both penalty and actual balls to the innings data

**State Management**

- Updates Redux with the latest balls for the current innings and over
- Resets `isPlusOneBallClicked` flag (except for "Bowler Run-up Start")
- Stores balls in the correct innings (1-4) based on `inningsNumber`
- Handles both online and offline scenarios

**Data Persistence**

- Saves ball data to local storage for offline access
- Checks if the ball is saved in the local storage and get the unsaved balls list from the local storage and save them to the server
- Maintains action logs for auditing purposes
- Handles server synchronization for online scenarios

**Pair Cricket End-of-Pair Logic**

- Triggers when:
  - Match is Pair Cricket
  - Last over of the current pair is complete
  - Last ball of the over has been bowled
  - Last ball was a valid delivery
- Performs the following actions:
  - Resets striker and non-striker in Redux
  - Creates two "No Count Ball" entries for retired out (rto)
  - Updates the out players list
  - Forces UI/state updates

**State Cleanup and Sync**

- Clears temporary actions when offline
- Handles over completion via `addMaxBallToCompleteOver()`
- Updates connected scoreboards if enabled
- Maintains data consistency across all states

### `updateBallSyncStatus({ inningsData, clientIds, clientIdBallId })`

This method updates the synchronization status of balls in an innings, marking them as saved and updating their ball IDs.

**Parameters:**

- `inningsData`: Array of ball objects representing the current innings data
- `clientIds`: Array of client IDs to be updated
- `clientIdBallId`: Object mapping client IDs to their corresponding ball IDs

**Returns:**

- A new array with updated ball objects if changes were made, otherwise returns the original array

**Functionality:**

- Creates a copy of the input innings data to avoid direct mutation
- Iterates through the provided client IDs to find and update matching balls
- For each matching ball:
  - Updates the `isSaved` flag to `true`
  - Sets the `ballId` from the provided mapping
- Only returns a new array if updates were made, otherwise returns the original array
- Maintains referential equality when no changes are needed

### `addMaxBallToCompleteOver()`

This method ensures the current over is properly completed by adding any missing "Bowler Count Balls" if needed.

**Functionality:**

- Identifies if the current over needs additional balls to complete it
- Considers only valid balls (excludes run-ups and penalties)
- Automatically triggers `endOver()` if the maximum balls per over is reached
- Maintains the correct ball count for the over

### `endOver()`

This asynchronous method finalizes the current over and prepares for the next over by adding remaining balls as "Bowler Count Ball" with 0 runs.

**Functionality:**

- Determines the next ball number based on the last ball bowled
- Handles special cases for different ball types to maintain accurate ball count
- Creates "Bowler Count Ball" entries for any remaining balls in the over
- Updates the appropriate innings' ball data in Redux store
- Saves the updated ball data to local storage
- Triggers calculation of current innings data
- Saves the balls to the server asynchronously

### `calculateCurrentOverScore()`

This method calculates the total runs scored in the current over, excluding certain ball types.

**Returns:**

- `number`: Total runs scored in the current over

**Functionality:**

- Calculates the sum of runs from all balls in the current over
- Handles special cases for different match formats:
  - For Pair Cricket: Excludes "Auto Comment Ball", "No Count Ball", and "Remove Penalties" from the calculation
  - For other formats: Only excludes "Auto Comment Ball" and "No Count Ball"
- Returns the total runs scored in the current over
- Used to track and display the runs scored in the current over in the UI

### `swapPlayers()`

This utility method swaps the striker and non-striker batsmen in the batting crease.

**Functionality:**

- Swaps the current striker with the non-striker
- Updates the Redux store to reflect the change in batting positions
- Used by `changeStrike()` to implement the actual swap after determining a strike change is needed
- Maintains the game state by ensuring the correct batsman is on strike after each delivery

### `changeStrike()`

This method determines whether to swap the striker and non-striker based on the runs scored from a ball.

**Parameters:**

- `ballObject`: A single `BallObject` containing information about the current ball

**Functionality:**

- Handles different ball types to determine if the strike should be changed:
  - For wides: Considers only the extra runs (total runs minus wide ball runs)
  - For no-balls: Considers only the extra runs (total runs minus no-ball runs)
  - For regular deliveries: Considers the actual runs scored
- Special cases:
  - Does not change strike for penalty adjustments ("Add Penalties" or "Remove Penalties")
  - Only changes strike on odd-numbered runs after accounting for extras
- Uses the `swapPlayers()` method to perform the actual striker/non-striker swap

**Key Rules:**

- Strike changes on odd-numbered runs (1, 3, 5, etc.)
- Wide and no-ball extras don't count towards strike change
- Penalty adjustments don't affect the strike

### `updateAllInningsData()`

This method updates the innings data in the Redux store with the latest match statistics, including overs bowled, current score, and wickets fallen.

**Functionality:**

1. **Innings Data Update**

   - Retrieves the current innings number and starting score (if any)
   - Handles updates differently based on the current innings (1-4)
   - For each innings, updates:
     - Overs bowled (formatted as X.Y where X is complete overs and Y is balls in current over)
     - Current score (with special handling for Pair Cricket format)
     - Number of wickets fallen

2. **Special Format Handling**

   - **Pair Cricket**: Adds starting score to the current inning score
   - **Standard Matches**: Uses the current inning score directly

3. **Redux State Management**

   - Dispatches `setAllInningsData` with updated match statistics
   - Preserves existing innings data while updating the current innings
   - Handles all four possible innings independently

4. **Over Calculation**
   - Calculates complete overs and balls in the current over
   - Formats the overs display (e.g., 12.3 for 12 overs and 3 balls)
   - Considers the number of balls per over from match settings

### `editStrikerAndNonStriker({ newPlayerId, playerRole })`

This method handles the replacement of either the striker or non-striker batsman during a match, updating all relevant ball data and player statistics.

**Parameters:**

- `newPlayerId`: The ID of the new player being brought in
- `playerRole`: Specifies whether to replace the 'striker' or 'non-striker'

**Functionality:**

1. **Player Replacement**

   - Retrieves current striker and non-striker details
   - Updates the specified player role with the new player's information
   - Dispatches the updated player to Redux store

2. **Ball Data Update**

   - Iterates through all balls in the current innings
   - Updates references to the old player ID with the new player ID
   - Handles special cases for "Auto Comment Ball" to update commentary
   - Preserves all other ball data while marking updated balls as unsaved

3. **Player Statistics**

   - Fetches and displays the new player's career statistics
   - Updates the commentary to reflect the player change
   - Maintains batting order and partnership information

4. **Data Persistence**
   - Updates the Redux store with modified ball data
   - Handles different innings (1-4) appropriately
   - Saves changes to the server if updates were made

### `getSelectedBowlerData({ id })`

This method calculates and returns detailed statistics for a specific bowler based on their performance in the current innings.

**Parameters:**

- `id`: The unique identifier of the bowler

**Returns:**

- `Bowler`: An object containing the bowler's statistics including:
  - `id`: Bowler's unique identifier
  - `name`: Bowler's name
  - `balls`: Number of legal balls bowled
  - `maiden`: Number of maiden overs
  - `runs`: Total runs conceded
  - `wickets`: Total wickets taken
  - `economy`: Bowling economy rate (runs per over)

**Functionality:**

1. Initializes a default bowler object with zero values
2. Retrieves all balls bowled by the specified bowler in the current innings
3. Calculates:
   - Wickets taken (excluding certain dismissal types)
   - Runs conceded (including no-balls and byes)
   - Legal balls bowled
   - Maiden overs using `calculateMaidenOver`
   - Economy rate based on runs and balls bowled
4. Returns the complete bowler statistics

### `editBowlerAndPrevBowler({ newPlayerId, playerRole, selectedOver })`

This method handles the replacement of bowlers during a match, updating all relevant ball data and maintaining match state.

**Parameters:**

- `newPlayerId`: The ID of the new bowler
- `playerRole`: Specifies whether to replace 'currentBowler' or 'previousBowler'
- `selectedOver`: Indicates if the change is for the current over or a previous over

**Functionality:**

1. **Bowler Replacement**

   - Retrieves current and previous bowler details
   - Updates the specified bowler role with the new bowler's information
   - Handles special cases for bowler run-up if enabled
   - Dispatches updates to the Redux store

2. **Ball Data Management**

   - Iterates through all balls in the current innings
   - Updates bowler references in ball data
   - Handles special cases for "Auto Comment Ball"
   - Manages wicket-taker information
   - Creates a new ball object for bowler run-up if needed

3. **Over Management**

   - Handles both current over and previous over updates
   - Maintains ball numbering consistency
   - Updates over completion status

4. **State Synchronization**
   - Updates Redux store with modified ball data
   - Handles different innings (1-4)
   - Saves changes to the server
   - Updates striker/non-striker and bowling data

### `checkIsSuperOver(): boolean`

This method determines whether the current match situation requires a Super Over to be played, typically when the match ends in a tie.

**Returns:**

- `boolean`: `true` if a Super Over is needed, `false` otherwise

**Functionality:**

1. **Match Status Check**

   - Only activates during the second innings
   - Retrieves scores from both innings
   - Considers match format (Test matches never go to Super Over)

2. **Tie Conditions**

   - **Standard Matches:**
     - Scores are tied after both innings
     - All wickets are lost in the second innings
     - All overs are bowled in the second innings
   - **Revised Target Matches:**
     - When a revised target is set (e.g., DLS method)
     - Checks if the score is one less than the target
     - Verifies if all overs are bowled or all wickets lost

3. **Super Over Specifics**
   - Tracks Super Over balls separately
   - Manages Super Over-specific rules and constraints
   - Handles multiple Super Overs if needed

### `startSecondInningsIn2XSeries(): boolean`

Determines if the second innings should be started in a 2X series match based on the current match state.

**Returns:**

- `boolean`: `true` if conditions are met to start second innings, `false` otherwise

**Functionality:**

1. **Match Format Check**

   - Verifies the match is a 2X series
   - Calculates the total and half-innings ball counts

2. **Innings Transition Conditions**

   - Checks if first innings has reached exactly half the total balls
   - Handles early innings end if all wickets fall before half-innings
   - Ensures second innings hasn't started yet

3. **Special Cases**
   - Handles team all-out scenarios
   - Considers different match formats and ball counts

### `showContinueFirstInningsButton(): boolean`

Determines if the "Continue First Innings" button should be shown in a 2X series.

**Returns:**

- `boolean`: `true` if the button should be shown, `false` otherwise

**Functionality:**

1. **Match State Analysis**

   - Calculates half-innings ball count
   - Tracks good balls bowled in second innings
   - Monitors wicket count in both innings

2. **Display Conditions**
   - Shows when second innings reaches half-innings
   - Handles cases where first innings wasn't completed
   - Considers team all-out scenarios

### `showContinueSecondInningsButton(): boolean`

Determines if the "Continue Second Innings" button should be shown in a 2X series.

**Returns:**

- `boolean`: `true` if the button should be shown, `false` otherwise

**Functionality:**

1. **Over and Ball Tracking**

   - Monitors current over progress
   - Tracks balls bowled in the current over
   - Handles different over formats (e.g., 100-ball cricket)

2. **Match State Analysis**
   - Checks if first innings is complete
   - Verifies second innings hasn't been continued yet
   - Considers match completion scenarios

### `onPressContinueFirstInnings()`

Handles the continuation of the first innings in a 2X series match.

**Functionality:**

1. **State Updates**

   - Sets the innings continuation flag
   - Updates team and player information
   - Restores first innings state

2. **Data Restoration**

   - Loads first innings ball data
   - Updates batting and bowling teams
   - Restores player lineups and batting order

3. **UI Refresh**
   - Triggers scoreboard updates
   - Recalculates match statistics
   - Updates all relevant UI components

### `onPressContinueSecondInnings()`

Handles the continuation of the second innings in a 2X series match.

**Functionality:**

1. **State Updates**

   - Sets the second innings continuation flag
   - Swaps team roles (batting/bowling)
   - Updates to second innings state

2. **Data Management**

   - Loads second innings ball data
   - Updates team and player information
   - Restores batting order and lineups

3. **UI and Calculations**
   - Triggers scoreboard refresh
   - Recalculates match statistics
   - Updates all relevant UI components

### `checkBowlerMaxOvers({ bowlerId })`

This method checks if a bowler has reached their maximum allowed overs based on match rules.

**Parameters:**

- `bowlerId`: The unique identifier of the bowler

**Returns:**

- `boolean`: `true` if bowler has reached maximum overs, `false` otherwise

**Functionality:**

1. Calculates the average overs per bowler based on match rules (total overs / 5)
2. Counts the number of legal balls bowled by the specified bowler
3. Converts the ball count to overs (e.g., 8 balls = 1.2 overs)
4. Compares the bowler's overs bowled against the allowed maximum

# Methods from ScoringPanel

### `onClickHandleSave(data: IdValue)`

Handles the saving of player selection (batsman or bowler) and updates the match state accordingly.

**Parameters:**

- `data`: Object containing player ID and name

**Functionality:**

1. **Player Selection Handling**

   - Manages both bowler and batsman selection
   - Handles special cases for Super Over matches
   - Fetches player statistics if connected

2. **Bowler Selection**

   - Checks bowler over limits
   - Updates bowler details in state
   - Creates ball entry for bowler change
   - Handles strike change conditions

3. **Batsman Selection**

   - Manages striker and non-striker changes
   - Handles runner assignments
   - Updates player statistics display

4. **State Management**
   - Updates Redux store with new player information
   - Maintains match flow and ball tracking
   - Handles special match formats and rules

### `addNewStriker({ playerStats })`

Adds a new striker to the batting lineup and updates the match state.

**Parameters:**

- `playerStats`: Object containing the player's career statistics

**Functionality:**

1. **Player Update**

   - Sets the new striker in Redux store
   - Initializes player statistics (runs, balls, etc.)

2. **Ball Creation**

   - Creates an "Auto Comment Ball" entry
   - Includes player statistics in the commentary
   - Handles different match scenarios (start of innings, etc.)

3. **UI Updates**
   - Triggers UI refresh
   - Updates scoreboard and player displays

### `addNewNonStriker({ playerStats })`

Adds a new non-striker to the batting lineup and updates the match state.

**Parameters:**

- `playerStats`: Object containing the player's career statistics

**Functionality:**

1. **Player Update**

   - Sets the new non-striker in Redux store
   - Initializes player statistics

2. **Ball Creation**

   - Creates an "Auto Comment Ball" entry
   - Includes player statistics in the commentary
   - Handles different match scenarios

3. **State Management**
   - Updates the match state
   - Maintains batting order
   - Triggers UI updates

**Key Points:**

- Both `addNewStriker` and `addNewNonStriker` handle player statistics display
- They maintain consistency in how players are added to the game
- They work with the broader match flow managed by `onClickHandleSave`
- They handle both online and offline scenarios gracefully

## `checkIsOverComplete()`

### Purpose

Determines if the current over is complete based on the number of legal (goodBallsArr) deliveries.

### Logic

- Uses the lastBallObject to get the current over.
- For Super Over:
  - Filters only super over deliveries.
- For normal overs:
  - Filters all deliveries in the current over.
  - Filters only "good" balls (valid deliveries).
- If the number of good balls in current over is >= ballsPerOver, and isPlusOneBallClicked is false → returns true.

### Conditions

```
ballsInCurrentOver >= ballsPerOver && !isPlusOneBallClicked
```

## `checkTestMatchResults()`

### Purpose

Evaluates whether a Test match has reached its natural conclusion.

### Logic

- Applies different logic based on whether follow-on is enforced (matchData?.isFollowon == 1).
- Adds team scores based on innings:
  - With follow-on: 1st + 4th vs 2nd + 3rd.
  - Without follow-on: 1st + 3rd vs 2nd + 4th.
- Checks if:
  - All batters are out, OR
  - One team has surpassed the other's total.

### Conditions

```
outPlayersList.length === totalBatters - 1 ||
team1Total > team2Total
```

## `showEndMatch()`

### Purpose

Determines if the match should end, based on current match format and progress.

### Key Logic By Format

#### Test Match

- Uses `checkTestMatchResults()`.

#### DLS Match

Ends if:

- Team 2 reaches or fails to reach DLS target.
- Overs are exhausted.
- Team 2 is all out.

#### 2X Format

Ends if:

- Team 2 beats Team 1's total.
- Both innings complete their overs or all out.
- Team 2 is all out before reaching target.
- Halfway logic: if half the match is done, and the outcome is clear.

#### Pair Cricket

Ends if:

- Required number of pairs and overs are completed.
- Ball type is valid and not a run-up type.

#### Super Over

Ends if:

- Super over balls exhausted.
- Wickets = 2.
- Runs are chased or cannot be chased.

### Other End Conditions

- All players are out in Team 2.
- Overs exhausted.
- Target met.

## `checkIsInningCompleted()`

### Purpose

Checks whether the current innings is complete and needs to switch to next innings.

### Logic By Format

#### Test Match

- Ends if all players are out or innings flag is clicked (2nd/3rd/4th innings).

#### Super Over

- Uses `checkInningsCompletedInSuperOver()`.

#### Limited Overs

If:

- Balls in current over >= ballsPerOver AND total overs completed.
- All players out.
- DLS applied and overs exhausted.
- Special handling for 2X format:
  - Uses half-match logic to determine whether to start or continue 2nd innings.

#### Pair Cricket

- Ends if all pairs complete their overs or ball type is valid and final.

## `checkInningsCompletedInSuperOver()`

### Purpose

Determines if a Super Over innings is complete.

### Logic

- Gets all valid (goodBallsArr) super over deliveries.
- Super over ends when:
  - 6 legal balls bowled (5 for 100-ball format), OR
  - 2 wickets fall.
- If second innings has same number of deliveries → don't end.

### Conditions

```
goodBalls === 6 || wickets === 2  // For normal
goodBalls === 5 || wickets === 2  // For 100-ball
```

## `onPressPlusOneBall()`

### Purpose

Allows manual addition of one extra ball to the over (used for correction or continuation).

### Actions

- Dispatches action log.
- Increments currentOverMaxBalls.
- Updates over number and UI via `triggerForceUpdateForCreateBall()`.

# InningsComponent

## `onClickEndScoring()`

### Purpose

Ends the match scoring session and returns to the previous screen.

### Logic

1. **Callback Execution**

   - Sets loading state
   - Dispatches `endScoringThunk()` with current club and match ID
   - Unwraps and stores the response

2. **Response Handling**
   - If successful (`res.responseState === true`):
     - Navigates back (`navigation.goBack()`)
   - If unsuccessful:
     - Shows error modal with error message

### Offline Handling

- Provides `noInternetInfo` to display relevant message when offline
- Ensures proper error messaging for network issues

## `onClickStartInnings()`

### Purpose

Controls the flow of starting the next innings based on current match state and format.

### Logic by Inning Number

#### Current Inning 1 (Starting 2nd Innings)

- Starts 2nd innings using:
  ```typescript
  cricketController.onClickStartNextInnings({ inningsNumber: 2 });
  ```

#### Pair Cricket Specific Logic

- Calculates penalty runs from `inning1Balls`
- If penalties exist:
  1. Creates a "penalty" ball entry for penalty runs
  2. Waits for 2 seconds
  3. Adds starting score for second innings with another penalty-type ball

#### Current Inning 2 (3rd Innings - Test Matches)

- Handles follow-on logic for Test matches
- **Conditions**:
  - If Team 1 has a higher score → Shows follow-on modal
  - If `isFollowon == 1` → Team 1 bats again
    - Starts innings 3
    - Sets innings headers and updates Redux states
  - If no follow-on:
    - Team 2 bats again
    - Starts innings 3 and updates Redux states

#### Current Inning 3 (4th Innings)

- Starts 4th innings using:
  ```typescript
  cricketController.onClickStartNextInnings({ inningsNumber: 4 });
  ```
- Handles follow-on conditions for batting order

### State Management

- Updates Redux states including:
  - Batting team name
  - Bowling team name
  - Players list
  - Batting order
  - UI labels for innings

### Final Step

- Triggers UI update:
  ```typescript
  triggerForceUpdateForCreateBall();
  ```

## `onClickFollowOnOk()`

### Purpose

Handles confirmation of follow-on in Test matches.

### Logic

1. **Innings Initialization**
   - Starts innings 3 using:
     ```typescript
     onClickStartNextInnings({ inningsNumber: 3 });
     ```
2. **UI Updates**
   - Updates UI labels for innings 3 and 4
3. **Backend Communication**
   - Saves follow-on info to backend:
     - `isFollowon = 1`
     - `isFollowonStr = "followon"`
   - Fetches latest match info
4. **UI Refresh**
   - Triggers force UI update

## `onClickFollowOnCancel()`

### Purpose

Handles rejection of follow-on in Test matches.

### Logic

1. **Innings Initialization**
   - Starts innings 3 using:
     ```typescript
     cricketController.onClickStartNextInnings({ inningsNumber: 3 });
     ```
2. **State Updates**
   - Sets Team 1 as next batting team
   - Sets Team 2 as bowling team
   - Assigns players and batting order
3. **Backend Communication**
   - Saves "no follow-on" to backend:
     - `isFollowon = 0`
     - `isFollowonStr = "nofollowon"`
   - Fetches latest match info
4. **UI Updates**
   - Triggers UI refresh with updated states
