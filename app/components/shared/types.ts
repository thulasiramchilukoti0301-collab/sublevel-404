export type ExperienceScene = "part-a" | "part-b";

export type ExperienceShellProps = {
  initialScene?: ExperienceScene;
};

export type PartProps = {
  onComplete: () => void;
  muted: boolean;
};
