// Footprints the player cannot walk through, taken from the furniture.
import { things } from './furniture.js';
import { obstaclesOf } from '../core/furnish.js';

export const ROOM_OBSTACLES = obstaclesOf(things);
