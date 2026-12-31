import type {NormalizedLandmark} from '@mediapipe/tasks-vision';
/** Pinch is normalized to hand size to reduce sensitivity to camera distance. */
export function isPinching(hand:NormalizedLandmark[]):boolean{
 const thumb=hand[4],index=hand[8],wrist=hand[0],middle=hand[9];if(!thumb||!index||!wrist||!middle)return false;
 const scale=Math.hypot(wrist.x-middle.x,wrist.y-middle.y);return scale>.01&&Math.hypot(thumb.x-index.x,thumb.y-index.y)/scale<.35;
}
