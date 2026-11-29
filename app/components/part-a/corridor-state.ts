export type CorridorStep = "threshold" | "junction" | "encounter" | "fleeing" | "safe" | "failed" | "keycard" | "collected";
export type CorridorAction = "advance" | "take-brace" | "fight" | "flee" | "hide" | "exit" | "inspect" | "collect" | "retry";
export type CorridorState = { step: CorridorStep; hasBrace: boolean; route: "fight" | "flee" | null };
export const initialCorridor: CorridorState = { step: "threshold", hasBrace: false, route: null };

// Explicit transitions prevent hidden/rapidly repeated controls from skipping the encounter.
export function corridorReducer(state: CorridorState, action: CorridorAction): CorridorState {
  switch (state.step) {
    case "threshold":
      return action === "advance" ? { ...state, step: "junction" } : state;
    case "junction":
      if (action === "take-brace") return { ...state, hasBrace: true };
      return action === "advance" ? { ...state, step: "encounter" } : state;
    case "encounter":
      if (action === "fight") return { ...state, step: state.hasBrace ? "safe" : "failed", route: "fight" };
      return action === "flee" ? { ...state, step: "fleeing", route: "flee" } : state;
    case "fleeing":
      if (action === "hide") return { ...state, step: "safe" };
      return action === "exit" ? { ...state, step: "failed" } : state;
    case "safe":
      return action === "inspect" ? { ...state, step: "keycard" } : state;
    case "keycard":
      return action === "collect" ? { ...state, step: "collected" } : state;
    case "failed":
      return action === "retry" ? { step: "junction", hasBrace: false, route: null } : state;
    default:
      return state;
  }
}
